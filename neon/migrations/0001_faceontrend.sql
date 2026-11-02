-- 0001_init.sql
-- =====================================================================
-- FaceOnTrend unified Neon PostgreSQL business schema
-- 所属网站: AI Video Site (AI 视频生成器)
-- 归属说明: 全部业务表 / RPC / 索引位于独立 schema `faceontrend`,
--           与同项目其他网站(public schema)完全隔离,可整体独立迁移:
--           pg_dump --schema=faceontrend
-- 安全模型: RLS 全表启用且不建任何客户端策略(客户端不可读写),
--           仅服务端通过 Neon 连接池访问;前端永远经 Next.js API 路由。
-- 幂等性:   本脚本可重复执行(create if not exists / or replace / on conflict)。
-- 禁止事项: 不使用 DROP SCHEMA CASCADE;不修改其他网站对象;
--           不触碰共享 auth 用户数据;不删除其他网站存储桶。
-- =====================================================================

create schema if not exists faceontrend;

comment on schema faceontrend is
  'AI Video Site Starter 专属业务 schema(表/RPC/索引)。整体迁移: pg_dump --schema=faceontrend';

-- =====================================================================
-- 用户(匿名会话注册表)
-- =====================================================================
-- 预留表:当前版本身份由签名 Cookie(faceontrend_sid)提供 user_id,本表暂未被代码写入;
-- 二期账号体系迁移时作为归属表。
create table if not exists faceontrend.users (
  id         text primary key,                -- 匿名会话 user id
  created_at timestamptz not null default now()
);
comment on table faceontrend.users is 'AI Video Site Starter: 匿名会话用户注册表(预留,二期账号体系用)';

-- =====================================================================
-- 钱包与积分
-- =====================================================================
create table if not exists faceontrend.wallets (
  user_id    text primary key,
  balance    integer not null default 0 check (balance >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table faceontrend.wallets is 'AI Video Site Starter: 积分钱包(每会话一行,余额>=0)';

create table if not exists faceontrend.credit_transactions (
  id             uuid primary key default gen_random_uuid(),
  user_id        text not null,
  amount         integer not null,              -- 正数入账,负数出账
  kind           text not null check (kind in ('hold','refund','purchase')),
  ref            text not null,                 -- job id / order id
  idempotency_key text not null unique,         -- hold:{jobId} / refund:{jobId} / waffo:{paymentRequestId} / sandbox:{orderId}
  created_at     timestamptz not null default now()
);
create index if not exists credit_transactions_user_idx
  on faceontrend.credit_transactions (user_id, created_at desc);
comment on table faceontrend.credit_transactions is 'AI Video Site Starter: 积分流水(idempotency_key 唯一约束保证幂等)';

-- =====================================================================
-- 视频任务
-- =====================================================================
create table if not exists faceontrend.generation_jobs (
  id                uuid primary key,
  user_id           text not null,
  template_id       text not null,
  quality           text not null,
  credits_charged   integer not null default 0,
  credits_refunded  integer not null default 0,
  status            text not null default 'queued' check (status in ('queued','processing','succeeded','failed')),
  provider          text not null,
  provider_task_id  text,
  error_code        text,
  photo_storage_ref text,
  result_audio_ref  text,
  result_silent_ref text,
  poster_ref        text,
  simulate_fail     boolean not null default false,
  mock              boolean not null default true,
  idempotency_key   text not null unique,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);
create index if not exists generation_jobs_user_idx
  on faceontrend.generation_jobs (user_id, created_at desc);
create index if not exists generation_jobs_status_idx
  on faceontrend.generation_jobs (status, updated_at);
comment on table faceontrend.generation_jobs is 'AI Video Site Starter: 视频生成任务(wan2.2-animate-mix / mock)';

-- =====================================================================
-- 订单与支付事件(Waffo)
-- =====================================================================
create table if not exists faceontrend.payment_orders (
  id                         uuid primary key,
  user_id                    text not null,
  plan_id                    text not null,
  amount_cents               integer not null,
  credits                    integer not null,
  status                     text not null default 'pending' check (status in ('pending','paid','failed')),
  gateway_order_id           text,               -- 网关侧单号(acquiringOrderId)
  gateway_payment_request_id text,               -- Waffo paymentRequestId(幂等键)
  created_at                 timestamptz not null default now(),
  updated_at                 timestamptz not null default now()
);
create index if not exists payment_orders_user_idx
  on faceontrend.payment_orders (user_id, created_at desc);
comment on table faceontrend.payment_orders is 'AI Video Site Starter: Waffo 支付订单(金额/积分由服务端决定)';

create table if not exists faceontrend.payment_events (
  id         uuid primary key default gen_random_uuid(),
  event_id   text not null unique, -- 23505 = 重复事件,幂等入账依赖此约束
  type       text,
  created_at timestamptz not null default now()
);
comment on table faceontrend.payment_events is 'AI Video Site Starter: Waffo webhook 事件去重(event_id = waffo:{paymentRequestId}:{orderStatus})';

-- =====================================================================
-- 删除请求(合规通道)
-- =====================================================================
create table if not exists faceontrend.deletion_requests (
  id         uuid primary key default gen_random_uuid(),
  user_id    text,
  contact    text,
  reason     text,
  status     text not null default 'open' check (status in ('open','done')),
  created_at timestamptz not null default now()
);
comment on table faceontrend.deletion_requests is 'AI Video Site Starter: 数据删除请求(合规通道)';

-- =====================================================================
-- 积分 RPC(全部在 faceontrend schema,函数体内显式 schema 限定,不依赖 search_path)
-- 幂等与并发(P0):
--   - 幂等抢占: INSERT .. ON CONFLICT (idempotency_key) DO NOTHING,并发同键只有一个生效;
--   - 键复用校验: 重复调用必须 user_id/金额/业务类型/业务引用 完全一致,否则 IDEMPOTENCY_CONFLICT;
--   - refund: 必须存在对应 hold,且该业务引用退款累计 ≤ 实扣(钱包行锁串行化校验);
--   - purchase: 用户与积分只取自本地 payment_orders 行,订单 pending→paid 原子认领,
--     调用方无法凭任意参数充值;
--   - 任一异常整事务回滚(PostgREST 单请求单事务),不会半入账/重复入账。
-- 权限策略: 默认 INVOKER,仅服务端角色可 EXECUTE(见文末授权),
--           浏览器客户端一律拒绝。
-- 注意: CREATE OR REPLACE 会整体覆盖函数体——本文件是这些函数的唯一事实来源,
--       勿在生产手工改函数体;签名不变,重复执行本文件即恢复标准逻辑。
-- =====================================================================

create or replace function faceontrend.get_balance(p_user_id text)
returns integer
language sql
stable
as $$
  select coalesce((select balance from faceontrend.wallets where user_id = p_user_id), 0);
$$;
comment on function faceontrend.get_balance(text) is 'AI Video Site Starter: 查询积分余额';

create or replace function faceontrend.hold_credits(p_user_id text, p_amount integer, p_ref text, p_idem text)
returns integer
language plpgsql
as $$
declare
  v_user    text;
  v_amount  integer;
  v_kind    text;
  v_ref     text;
  v_balance integer;
begin
  if p_amount <= 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  -- 幂等抢占:并发同键请求只有一个 INSERT 生效,其余走一致性校验
  insert into faceontrend.credit_transactions (user_id, amount, kind, ref, idempotency_key)
  values (p_user_id, -p_amount, 'hold', p_ref, p_idem)
  on conflict (idempotency_key) do nothing;

  if not found then
    -- 重复调用:必须与首次的 user_id/金额/业务类型/业务引用 完全一致
    select user_id, amount, kind, ref
      into v_user, v_amount, v_kind, v_ref
      from faceontrend.credit_transactions
     where idempotency_key = p_idem;
    if v_user    is distinct from p_user_id
       or v_amount is distinct from -p_amount
       or v_kind   is distinct from 'hold'
       or v_ref    is distinct from p_ref then
      raise exception 'IDEMPOTENCY_CONFLICT';
    end if;
    return faceontrend.get_balance(p_user_id);
  end if;

  insert into faceontrend.wallets (user_id, balance) values (p_user_id, 0)
  on conflict (user_id) do nothing;

  -- 原子扣减:余额不足抛 INSUFFICIENT_CREDITS,整事务回滚(含上面的流水行)
  update faceontrend.wallets
     set balance = balance - p_amount, updated_at = now()
   where user_id = p_user_id and balance >= p_amount
  returning balance into v_balance;

  if v_balance is null then
    raise exception 'INSUFFICIENT_CREDITS';
  end if;

  return v_balance;
end;
$$;
comment on function faceontrend.hold_credits(text, integer, text, text) is 'AI Video Site Starter: 生成前原子预扣积分(并发幂等,键复用需四元组一致,余额不足抛 INSUFFICIENT_CREDITS)';

create or replace function faceontrend.refund_credits(p_user_id text, p_amount integer, p_ref text, p_idem text)
returns integer
language plpgsql
as $$
declare
  v_user     text;
  v_amount   integer;
  v_kind     text;
  v_ref      text;
  v_hold     integer;
  v_refunded integer;
  v_balance  integer;
begin
  if p_amount <= 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  -- 必须存在同用户、同业务引用的原始 hold,否则拒绝退款
  select abs(amount) into v_hold
    from faceontrend.credit_transactions
   where kind = 'hold' and ref = p_ref and user_id = p_user_id
   limit 1;
  if v_hold is null then
    raise exception 'REFUND_WITHOUT_HOLD';
  end if;
  if exists(select 1 from faceontrend.credit_transactions where user_id=p_user_id and kind='commit' and ref=p_ref) then
    raise exception 'REFUND_AFTER_COMMIT';
  end if;

  -- 钱包行锁:串行化同用户全部积分操作,防止并发多键退款绕过总额校验
  insert into faceontrend.wallets (user_id, balance) values (p_user_id, 0)
  on conflict (user_id) do nothing;
  select balance into v_balance
    from faceontrend.wallets where user_id = p_user_id for update;

  -- 幂等抢占(锁后执行)
  insert into faceontrend.credit_transactions (user_id, amount, kind, ref, idempotency_key)
  values (p_user_id, p_amount, 'refund', p_ref, p_idem)
  on conflict (idempotency_key) do nothing;

  if not found then
    -- 重复调用:必须与首次的 user_id/金额/业务类型/业务引用 完全一致
    select user_id, amount, kind, ref
      into v_user, v_amount, v_kind, v_ref
      from faceontrend.credit_transactions
     where idempotency_key = p_idem;
    if v_user    is distinct from p_user_id
       or v_amount is distinct from p_amount
       or v_kind   is distinct from 'refund'
       or v_ref    is distinct from p_ref then
      raise exception 'IDEMPOTENCY_CONFLICT';
    end if;
    return faceontrend.get_balance(p_user_id);
  end if;

  -- 退款累计(含本次)不得超过实扣
  select coalesce(sum(amount), 0) into v_refunded
    from faceontrend.credit_transactions
   where kind = 'refund' and ref = p_ref and user_id = p_user_id;
  if v_refunded > v_hold then
    raise exception 'REFUND_EXCEEDS_HOLD';
  end if;

  update faceontrend.wallets
     set balance = balance + p_amount, updated_at = now()
   where user_id = p_user_id
  returning balance into v_balance;

  return v_balance;
end;
$$;
comment on function faceontrend.refund_credits(text, integer, text, text) is 'AI Video Site Starter: 幂等退积分;必须对应原始 hold 且退款累计≤实扣(REFUND_WITHOUT_HOLD/REFUND_EXCEEDS_HOLD)';

create or replace function faceontrend.purchase_credits(p_order_id uuid, p_idem text)
returns integer
language plpgsql
as $$
declare
  v_user    text;
  v_credits integer;
  v_status  text;
  v_user2   text;
  v_amount  integer;
  v_kind    text;
  v_ref     text;
  v_balance integer;
begin
  if p_idem is null or length(trim(p_idem)) = 0 then
    raise exception 'INVALID_AMOUNT';
  end if;

  -- 只信任本地订单行:用户/积分数量全部取自 faceontrend.payment_orders,
  -- 调用方不能凭任意参数充值;金额一致性(防篡改)由服务端在调用前校验 Waffo 通知
  select user_id, credits, status into v_user, v_credits, v_status
    from faceontrend.payment_orders where id = p_order_id;
  if v_user is null then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if v_status = 'paid' then
    return faceontrend.get_balance(v_user); -- 已入账:幂等返回
  end if;
  if v_status <> 'pending' then
    raise exception 'ORDER_NOT_PAYABLE';
  end if;

  -- 钱包行锁:串行化同用户全部积分操作
  insert into faceontrend.wallets (user_id, balance) values (v_user, 0)
  on conflict (user_id) do nothing;
  select balance into v_balance
    from faceontrend.wallets where user_id = v_user for update;

  -- 幂等抢占(锁后执行)
  insert into faceontrend.credit_transactions (user_id, amount, kind, ref, idempotency_key)
  values (v_user, v_credits, 'purchase', p_order_id::text, p_idem)
  on conflict (idempotency_key) do nothing;

  if not found then
    -- 重复调用:必须与首次的 user_id/金额/业务类型/业务引用 完全一致
    select user_id, amount, kind, ref
      into v_user2, v_amount, v_kind, v_ref
      from faceontrend.credit_transactions
     where idempotency_key = p_idem;
    if v_user2  is distinct from v_user
       or v_amount is distinct from v_credits
       or v_kind   is distinct from 'purchase'
       or v_ref    is distinct from p_order_id::text then
      raise exception 'IDEMPOTENCY_CONFLICT';
    end if;
    return faceontrend.get_balance(v_user);
  end if;

  -- 原子认领订单 pending→paid:并发/重复回调只有一个事务能认领
  update faceontrend.payment_orders
     set status = 'paid', updated_at = now()
   where id = p_order_id and status = 'pending';
  if not found then
    raise exception 'ORDER_NOT_PAYABLE';
  end if;

  update faceontrend.wallets
     set balance = balance + v_credits, updated_at = now()
   where user_id = v_user
  returning balance into v_balance;

  return v_balance;
end;
$$;
comment on function faceontrend.purchase_credits(uuid, text) is 'AI Video Site Starter: Waffo 支付成功后幂等入账;只信任本地订单行并原子认领 pending→paid(ORDER_NOT_FOUND/ORDER_NOT_PAYABLE)';

-- 0002_wan3_generation_tiers.sql
-- =====================================================================
-- 0002 —— wan3.0-video 生成档位字段
-- 前置: 0001_init.sql 已执行
-- 幂等: 全部 add column if not exists,可重复执行
-- 兼容: 三列均可空,历史 animate-mix/mock 任务行保持 NULL
-- =====================================================================

alter table faceontrend.generation_jobs
  add column if not exists duration_seconds integer;
comment on column faceontrend.generation_jobs.duration_seconds is
  'wan3.0 输出时长(秒,5/10/15);历史 animate-mix/mock 任务为 NULL';

alter table faceontrend.generation_jobs
  add column if not exists aspect_ratio text;
comment on column faceontrend.generation_jobs.aspect_ratio is
  '用户选择的画面比例(9:16/16:9);历史任务为 NULL';

alter table faceontrend.generation_jobs
  add column if not exists provider_usage jsonb;
comment on column faceontrend.generation_jobs.provider_usage is
  'Provider 真实计费用量: {duration: 输入+输出秒数, fps, sr, costCnyEstimate: 成本估算(元)};利润核算用';

-- quality 列继续存分辨率档位(新任务为 "480P"/"720P"),无需结构变更。
-- RLS/权限继承 0001(新列随表生效,default privileges 已覆盖)。

-- 0003_account_auth.sql
-- =====================================================================
-- AI Video Site Starter 0003 —— 账号体系(激活 faceontrend.users)
-- 所属网站: AI Video Site (AI 视频生成器)
-- 设计约定(用户批准稿):
--   * 登录身份 = 经服务端验证的 Neon Auth user id(仅存 id/资料镜像);
--   * 第一版不做匿名历史迁移:登录时不批量修改 generation_jobs /
--     wallets / payment_orders 的 user_id,匿名任务保持原归属;
--   * user_sessions 仅作登录时"账号↔匿名会话"审计记录(附加性写入),
--     不参与任何归属判定;未来认领流程必须另行设计独立验证,不得
--     直接信任本表(共用浏览器的先后登录者会产生多账号关联)。
-- 幂等性: 可重复执行(if not exists / on conflict)。
-- 禁止事项: 不触碰共享 auth schema;不影响其他网站对象。
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. 激活 users 表:登录账号主档(Neon Auth user id 的资料镜像)
-- ---------------------------------------------------------------------
alter table faceontrend.users
  add column if not exists email         text,
  add column if not exists display_name  text,
  add column if not exists avatar_url    text,
  add column if not exists last_login_at timestamptz,
  add column if not exists updated_at    timestamptz not null default now();

create unique index if not exists users_email_uniq
  on faceontrend.users (lower(email)) where email is not null;

comment on table faceontrend.users is
  'AI Video Site Starter: 登录账号主档(id=Neon Auth user id,资料镜像;旧匿名会话行不与之混用)';
comment on column faceontrend.users.email is '登录邮箱(Google 账号或 OTP 邮箱),小写唯一';

-- ---------------------------------------------------------------------
-- 2. user_sessions:登录时账号与浏览器匿名会话的审计关联
--    (仅审计;不用于归属判定/历史迁移,原因见文件头)
-- ---------------------------------------------------------------------
create table if not exists faceontrend.user_sessions (
  user_id      text not null references faceontrend.users(id) on delete cascade,
  session_id   text not null,                     -- 登录时刻浏览器的 faceontrend_sid 匿名会话 id
  last_seen_at timestamptz not null default now(),
  primary key (user_id, session_id)
);
create index if not exists user_sessions_session_idx
  on faceontrend.user_sessions (session_id);
comment on table faceontrend.user_sessions is
  'AI Video Site Starter: 登录审计(账号↔匿名会话)。仅审计用途,不做归属迁移';

-- ---------------------------------------------------------------------
-- 3. 权限:与 0001 一致 —— RLS 全表启用,无客户端策略,仅服务端角色
-- ---------------------------------------------------------------------
alter table faceontrend.user_sessions enable row level security;

-- 0004_single_active_real_job.sql
-- AI Video Site Starter P0 成本保护：每个用户同一时间只允许一个真实生成任务。
-- 仅作用于 faceontrend.generation_jobs，不修改共享项目中的其他 schema。
-- 上线前先只读确认不存在同用户多个 queued/processing 的真实任务。
create unique index if not exists generation_jobs_one_active_real_user_idx
  on faceontrend.generation_jobs (user_id)
  where mock = false and status in ('queued', 'processing');

-- 0005_background_job_recovery.sql
-- FaceOnTrend 后台任务回收：租约与原子认领函数。
-- 所有业务对象位于 faceontrend schema；cron job 使用 faceontrend 前缀，避免影响共享项目中的其他站点。

alter table faceontrend.generation_jobs
  add column if not exists recovery_lease_until timestamptz,
  add column if not exists recovery_lease_token uuid,
  add column if not exists recovery_attempts integer not null default 0;

create index if not exists generation_jobs_recovery_due_idx
  on faceontrend.generation_jobs (updated_at)
  where mock = false
    and provider_task_id is not null
    and status in ('queued', 'processing');

create or replace function faceontrend.claim_generation_jobs(
  p_worker_token uuid,
  p_limit integer default 2,
  p_lease_seconds integer default 240
)
returns table(job_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
begin
  if p_worker_token is null then raise exception 'WORKER_TOKEN_REQUIRED'; end if;
  if p_limit < 1 or p_limit > 5 then raise exception 'INVALID_CLAIM_LIMIT'; end if;
  if p_lease_seconds < 60 or p_lease_seconds > 600 then raise exception 'INVALID_LEASE_SECONDS'; end if;

  return query
  with candidates as materialized (
    select j.id
      from faceontrend.generation_jobs j
     where j.mock = false
       and j.provider_task_id is not null
       and j.status in ('queued', 'processing')
       and (j.recovery_lease_until is null or j.recovery_lease_until <= now())
     order by j.updated_at asc
     for update skip locked
     limit p_limit
  )
  update faceontrend.generation_jobs j
     set recovery_lease_token = p_worker_token,
         recovery_lease_until = now() + make_interval(secs => p_lease_seconds),
         recovery_attempts = j.recovery_attempts + 1,
         updated_at = now()
    from candidates c
   where j.id = c.id
  returning j.id;
end;
$$;

create or replace function faceontrend.release_generation_job_lease(
  p_job_id uuid,
  p_worker_token uuid
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_released boolean;
begin
  update faceontrend.generation_jobs
     set recovery_lease_token = null,
         recovery_lease_until = null,
         updated_at = now()
   where id = p_job_id
     and recovery_lease_token = p_worker_token;
  v_released := found;
  return v_released;
end;
$$;

-- 0006_one_time_email_delivery.sql
-- Anonymous one-time checkout, single-use entitlement and email delivery.
-- Apply after 0005_background_job_recovery.sql.

create table if not exists faceontrend.one_time_orders (
  id uuid primary key,
  anonymous_session_hash text not null check (anonymous_session_hash ~ '^[0-9a-f]{64}$'),
  waffo_buyer_identity text not null,
  product_key text not null,
  product_id text not null,
  amount_cents integer not null check (amount_cents > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  valid_days integer not null check (valid_days between 1 and 365),
  payment_status text not null default 'pending' check (payment_status in ('pending','paid','failed','expired')),
  entitlement_status text not null default 'pending_payment' check (entitlement_status in ('pending_payment','available','reserved','consumed','action_required','expired')),
  workflow_status text not null default 'pending_payment' check (workflow_status in ('pending_payment','awaiting_email','queued','processing','awaiting_delivery','delivered','generation_failed','action_required','expired')),
  template_id text not null,
  duration_seconds integer not null,
  resolution text not null,
  aspect_ratio text not null,
  photo_storage_ref text not null,
  photo_cleanup_pending boolean not null default false,
  contact_email text,
  current_generation_job_id uuid,
  gateway_order_id text,
  delivery_status text not null default 'not_ready' check (delivery_status in ('not_ready','pending','sending','retry','sent','failed')),
  delivery_attempts integer not null default 0 check (delivery_attempts >= 0),
  delivery_next_attempt_at timestamptz,
  delivery_lease_token uuid,
  delivery_lease_until timestamptz,
  checkout_expires_at timestamptz not null,
  entitlement_expires_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists one_time_orders_session_idx
  on faceontrend.one_time_orders (anonymous_session_hash, created_at desc);
create index if not exists one_time_orders_delivery_due_idx
  on faceontrend.one_time_orders (delivery_next_attempt_at, updated_at)
  where delivery_status in ('pending','retry','sending');
create index if not exists one_time_orders_unpaid_expiry_idx
  on faceontrend.one_time_orders (checkout_expires_at)
  where payment_status='pending';

alter table faceontrend.generation_jobs alter column user_id drop not null;
alter table faceontrend.generation_jobs
  add column if not exists purchase_mode text not null default 'credits',
  add column if not exists one_time_order_id uuid references faceontrend.one_time_orders(id);
alter table faceontrend.generation_jobs drop constraint if exists generation_jobs_owner_check;
alter table faceontrend.generation_jobs add constraint generation_jobs_owner_check check (
  (purchase_mode='credits' and user_id is not null and one_time_order_id is null)
  or
  (purchase_mode='one_time' and user_id is null and one_time_order_id is not null and credits_charged=0)
);
alter table faceontrend.generation_jobs drop constraint if exists generation_jobs_purchase_mode_check;
alter table faceontrend.generation_jobs add constraint generation_jobs_purchase_mode_check
  check (purchase_mode in ('credits','one_time'));
create unique index if not exists generation_jobs_one_active_one_time_idx
  on faceontrend.generation_jobs (one_time_order_id)
  where purchase_mode='one_time' and status in ('queued','processing');
create index if not exists generation_jobs_one_time_idx
  on faceontrend.generation_jobs (one_time_order_id, created_at desc)
  where one_time_order_id is not null;
alter table faceontrend.one_time_orders drop constraint if exists one_time_orders_current_job_fkey;
alter table faceontrend.one_time_orders add constraint one_time_orders_current_job_fkey
  foreign key (current_generation_job_id) references faceontrend.generation_jobs(id);

create table if not exists faceontrend.one_time_upload_limits (
  rate_key text primary key,
  window_started_at timestamptz not null,
  request_count integer not null check (request_count > 0)
);

create or replace function faceontrend.consume_one_time_upload_limit(
  p_rate_key text, p_limit integer default 5, p_window_seconds integer default 3600
) returns boolean language plpgsql security definer set search_path='' as $$
declare v_count integer;
begin
  if length(p_rate_key) <> 64 or p_limit < 1 or p_window_seconds < 60 then
    raise exception 'INVALID_RATE_LIMIT_INPUT';
  end if;
  insert into faceontrend.one_time_upload_limits(rate_key,window_started_at,request_count)
  values(p_rate_key,now(),1)
  on conflict(rate_key) do update set
    window_started_at=case when faceontrend.one_time_upload_limits.window_started_at <= now()-make_interval(secs=>p_window_seconds) then now() else faceontrend.one_time_upload_limits.window_started_at end,
    request_count=case when faceontrend.one_time_upload_limits.window_started_at <= now()-make_interval(secs=>p_window_seconds) then 1 else faceontrend.one_time_upload_limits.request_count+1 end
  returning request_count into v_count;
  return v_count <= p_limit;
end $$;

create or replace function faceontrend.fulfill_one_time_order(
  p_order_id uuid, p_gateway_order_id text
) returns text language plpgsql security definer set search_path='' as $$
declare v_order faceontrend.one_time_orders%rowtype;
begin
  select * into v_order from faceontrend.one_time_orders where id=p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if v_order.payment_status='paid' then return 'duplicate'; end if;
  if v_order.payment_status<>'pending' then raise exception 'ORDER_NOT_PAYABLE'; end if;
  update faceontrend.one_time_orders set
    payment_status='paid', entitlement_status='available', workflow_status='awaiting_email',
    gateway_order_id=nullif(p_gateway_order_id,''),
    entitlement_expires_at=now()+make_interval(days=>v_order.valid_days), updated_at=now()
  where id=p_order_id;
  return 'fulfilled';
end $$;

create or replace function faceontrend.claim_one_time_generation(
  p_order_id uuid, p_session_hash text, p_email text, p_job_id uuid
) returns table(job_id uuid, created boolean)
language plpgsql security definer set search_path='' as $$
declare v_order faceontrend.one_time_orders%rowtype; v_status text;
begin
  select * into v_order from faceontrend.one_time_orders where id=p_order_id for update;
  if not found or v_order.anonymous_session_hash<>p_session_hash then raise exception 'ORDER_NOT_FOUND'; end if;
  if v_order.payment_status<>'paid' then raise exception 'PAYMENT_NOT_CONFIRMED'; end if;
  if v_order.entitlement_expires_at is null or v_order.entitlement_expires_at<=now() then raise exception 'ENTITLEMENT_EXPIRED'; end if;
  if v_order.current_generation_job_id is not null then
    select status into v_status from faceontrend.generation_jobs where id=v_order.current_generation_job_id;
    if v_status in ('queued','processing','succeeded') then
      return query select v_order.current_generation_job_id,false; return;
    end if;
  end if;
  if v_order.entitlement_status<>'available' then raise exception 'ENTITLEMENT_NOT_AVAILABLE'; end if;
  insert into faceontrend.generation_jobs(
    id,user_id,template_id,quality,duration_seconds,aspect_ratio,credits_charged,
    credits_refunded,status,provider,photo_storage_ref,simulate_fail,mock,idempotency_key,
    purchase_mode,one_time_order_id
  ) values (
    p_job_id,null,v_order.template_id,v_order.resolution,v_order.duration_seconds,v_order.aspect_ratio,0,
    0,'queued','',v_order.photo_storage_ref,false,false,'one-time:'||p_job_id::text,
    'one_time',v_order.id
  );
  update faceontrend.one_time_orders set contact_email=lower(p_email),
    current_generation_job_id=p_job_id,entitlement_status='reserved',workflow_status='queued',updated_at=now()
  where id=p_order_id;
  return query select p_job_id,true;
end $$;

create or replace function faceontrend.complete_one_time_generation(p_job_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  update faceontrend.one_time_orders o set entitlement_status='consumed',workflow_status='awaiting_delivery',
    delivery_status='pending',delivery_next_attempt_at=now(),updated_at=now()
  from faceontrend.generation_jobs j
  where j.id=p_job_id and j.one_time_order_id=o.id and o.current_generation_job_id=j.id
    and o.entitlement_status='reserved' and j.status='succeeded';
  return found;
end $$;

create or replace function faceontrend.release_one_time_generation(p_job_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  update faceontrend.one_time_orders o set entitlement_status='available',workflow_status='generation_failed',
    delivery_status='not_ready',delivery_next_attempt_at=null,updated_at=now()
  from faceontrend.generation_jobs j
  where j.id=p_job_id and j.one_time_order_id=o.id and o.current_generation_job_id=j.id
    and o.entitlement_status='reserved' and j.status='failed';
  return found;
end $$;

create or replace function faceontrend.require_one_time_action(p_job_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  update faceontrend.one_time_orders o set entitlement_status='action_required',workflow_status='action_required',
    delivery_status='not_ready',delivery_next_attempt_at=null,updated_at=now()
  from faceontrend.generation_jobs j
  where j.id=p_job_id and j.one_time_order_id=o.id and o.current_generation_job_id=j.id
    and o.entitlement_status='reserved';
  return found;
end $$;

create or replace function faceontrend.claim_one_time_deliveries(
  p_worker_token uuid,p_limit integer default 2,p_lease_seconds integer default 240,p_max_attempts integer default 5
) returns table(order_id uuid,job_id uuid,contact_email text)
language plpgsql security definer set search_path='' as $$
begin
  return query with candidates as materialized (
    select o.id from faceontrend.one_time_orders o
    where o.workflow_status='awaiting_delivery' and o.contact_email is not null
      and o.delivery_attempts<p_max_attempts
      and (o.delivery_status in ('pending','retry') or (o.delivery_status='sending' and o.delivery_lease_until<=now()))
      and coalesce(o.delivery_next_attempt_at,now())<=now()
    order by o.updated_at for update skip locked limit p_limit
  ) update faceontrend.one_time_orders o set delivery_status='sending',delivery_attempts=o.delivery_attempts+1,
      delivery_lease_token=p_worker_token,delivery_lease_until=now()+make_interval(secs=>p_lease_seconds),updated_at=now()
    from candidates c where o.id=c.id
    returning o.id,o.current_generation_job_id,o.contact_email;
end $$;

create or replace function faceontrend.finish_one_time_delivery(
  p_order_id uuid,p_worker_token uuid,p_success boolean,p_retry_at timestamptz,p_exhausted boolean
) returns boolean language plpgsql security definer set search_path='' as $$
begin
  update faceontrend.one_time_orders set
    delivery_status=case when p_success then 'sent' when p_exhausted then 'failed' else 'retry' end,
    workflow_status=case when p_success then 'delivered' when p_exhausted then 'action_required' else workflow_status end,
    delivery_next_attempt_at=case when p_success or p_exhausted then null else p_retry_at end,
    delivery_lease_token=null,delivery_lease_until=null,updated_at=now()
  where id=p_order_id and delivery_lease_token=p_worker_token and delivery_status='sending';
  return found;
end $$;

create or replace function faceontrend.claim_expired_one_time_uploads(p_limit integer default 20)
returns table(order_id uuid,photo_storage_ref text)
language plpgsql security definer set search_path='' as $$
begin
  return query with candidates as materialized (
    select o.id from faceontrend.one_time_orders o
    where o.photo_cleanup_pending=true
       or (o.payment_status='pending' and o.checkout_expires_at<=now())
       or (o.payment_status='paid' and o.entitlement_status='available' and o.entitlement_expires_at<=now())
    order by o.updated_at for update skip locked limit p_limit
  ) update faceontrend.one_time_orders o set
      payment_status=case when o.payment_status='pending' then 'expired' else o.payment_status end,
      entitlement_status='expired',workflow_status='expired',photo_cleanup_pending=true,updated_at=now()
    from candidates c where o.id=c.id
    returning o.id,o.photo_storage_ref;
end $$;

create or replace function faceontrend.release_stalled_one_time_submissions(p_limit integer default 20)
returns integer language plpgsql security definer set search_path='' as $$
declare v_count integer;
begin
  with stalled as materialized (
    select j.id,j.one_time_order_id from faceontrend.generation_jobs j
    where j.purchase_mode='one_time' and j.status='queued' and j.provider_task_id is null
      and j.created_at<=now()-interval '10 minutes'
    order by j.created_at for update skip locked limit p_limit
  ), failed as (
    update faceontrend.generation_jobs j set status='failed',error_code='PROVIDER_SUBMISSION_INTERRUPTED',updated_at=now()
    from stalled s where j.id=s.id returning j.id,j.one_time_order_id
  ) update faceontrend.one_time_orders o set entitlement_status='action_required',workflow_status='action_required',updated_at=now()
    from failed f where o.id=f.one_time_order_id and o.current_generation_job_id=f.id and o.entitlement_status='reserved';
  get diagnostics v_count = row_count;
  return v_count;
end $$;

alter table faceontrend.one_time_orders enable row level security;
alter table faceontrend.one_time_upload_limits enable row level security;

-- 0007_anonymous_browser_delivery.sql
-- Browser delivery for new anonymous One-Time Pass orders.
-- Existing rows default to `email`, preserving the 0006 email workflow and RPCs.
-- Apply after 0006_one_time_email_delivery.sql.

alter table faceontrend.one_time_orders
  drop constraint if exists one_time_orders_valid_days_check;
alter table faceontrend.one_time_orders
  add constraint one_time_orders_valid_days_check check (valid_days between 0 and 365);

alter table faceontrend.one_time_orders
  add column if not exists delivery_mode text not null default 'email';
alter table faceontrend.one_time_orders
  drop constraint if exists one_time_orders_delivery_mode_check;
alter table faceontrend.one_time_orders
  add constraint one_time_orders_delivery_mode_check check (delivery_mode in ('email','browser'));

alter table faceontrend.one_time_orders
  drop constraint if exists one_time_orders_workflow_status_check;
alter table faceontrend.one_time_orders
  add constraint one_time_orders_workflow_status_check check (
    workflow_status in (
      'pending_payment','awaiting_email','awaiting_submission','queued','processing',
      'awaiting_delivery','delivered','completed','generation_failed','action_required','expired'
    )
  );

create or replace function faceontrend.fulfill_one_time_order(
  p_order_id uuid, p_gateway_order_id text
) returns text language plpgsql security definer set search_path='' as $$
declare v_order faceontrend.one_time_orders%rowtype;
begin
  select * into v_order from faceontrend.one_time_orders where id=p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if v_order.payment_status='paid' then return 'duplicate'; end if;
  if v_order.payment_status<>'pending' then raise exception 'ORDER_NOT_PAYABLE'; end if;
  update faceontrend.one_time_orders set
    payment_status='paid', entitlement_status='available',
    workflow_status=case when v_order.delivery_mode='browser' then 'awaiting_submission' else 'awaiting_email' end,
    gateway_order_id=nullif(p_gateway_order_id,''),
    entitlement_expires_at=case
      when v_order.valid_days=0 then null
      else now()+make_interval(days=>v_order.valid_days)
    end,
    updated_at=now()
  where id=p_order_id;
  return 'fulfilled';
end $$;

-- New browser-delivered orders never accept or store an email address.
create or replace function faceontrend.claim_browser_one_time_generation(
  p_order_id uuid, p_session_hash text, p_job_id uuid
) returns table(job_id uuid, created boolean)
language plpgsql security definer set search_path='' as $$
declare v_order faceontrend.one_time_orders%rowtype; v_status text;
begin
  select * into v_order from faceontrend.one_time_orders where id=p_order_id for update;
  if not found or v_order.anonymous_session_hash<>p_session_hash or v_order.delivery_mode<>'browser' then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if v_order.payment_status<>'paid' then raise exception 'PAYMENT_NOT_CONFIRMED'; end if;
  if v_order.entitlement_expires_at is not null and v_order.entitlement_expires_at<=now() then
    raise exception 'ENTITLEMENT_EXPIRED';
  end if;
  if v_order.current_generation_job_id is not null then
    select status into v_status from faceontrend.generation_jobs where id=v_order.current_generation_job_id;
    if v_status in ('queued','processing','succeeded') then
      return query select v_order.current_generation_job_id,false; return;
    end if;
  end if;
  if v_order.entitlement_status<>'available' then raise exception 'ENTITLEMENT_NOT_AVAILABLE'; end if;
  insert into faceontrend.generation_jobs(
    id,user_id,template_id,quality,duration_seconds,aspect_ratio,credits_charged,
    credits_refunded,status,provider,photo_storage_ref,simulate_fail,mock,idempotency_key,
    purchase_mode,one_time_order_id
  ) values (
    p_job_id,null,v_order.template_id,v_order.resolution,v_order.duration_seconds,v_order.aspect_ratio,0,
    0,'queued','',v_order.photo_storage_ref,false,false,'one-time:'||p_job_id::text,
    'one_time',v_order.id
  );
  update faceontrend.one_time_orders set
    current_generation_job_id=p_job_id,entitlement_status='reserved',workflow_status='queued',updated_at=now()
  where id=p_order_id;
  return query select p_job_id,true;
end $$;

-- Keep the legacy email claim RPC, but make its expiry check compatible with valid_days=0.
create or replace function faceontrend.claim_one_time_generation(
  p_order_id uuid, p_session_hash text, p_email text, p_job_id uuid
) returns table(job_id uuid, created boolean)
language plpgsql security definer set search_path='' as $$
declare v_order faceontrend.one_time_orders%rowtype; v_status text;
begin
  select * into v_order from faceontrend.one_time_orders where id=p_order_id for update;
  if not found or v_order.anonymous_session_hash<>p_session_hash or v_order.delivery_mode<>'email' then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if v_order.payment_status<>'paid' then raise exception 'PAYMENT_NOT_CONFIRMED'; end if;
  if v_order.entitlement_expires_at is not null and v_order.entitlement_expires_at<=now() then
    raise exception 'ENTITLEMENT_EXPIRED';
  end if;
  if v_order.current_generation_job_id is not null then
    select status into v_status from faceontrend.generation_jobs where id=v_order.current_generation_job_id;
    if v_status in ('queued','processing','succeeded') then
      return query select v_order.current_generation_job_id,false; return;
    end if;
  end if;
  if v_order.entitlement_status<>'available' then raise exception 'ENTITLEMENT_NOT_AVAILABLE'; end if;
  insert into faceontrend.generation_jobs(
    id,user_id,template_id,quality,duration_seconds,aspect_ratio,credits_charged,
    credits_refunded,status,provider,photo_storage_ref,simulate_fail,mock,idempotency_key,
    purchase_mode,one_time_order_id
  ) values (
    p_job_id,null,v_order.template_id,v_order.resolution,v_order.duration_seconds,v_order.aspect_ratio,0,
    0,'queued','',v_order.photo_storage_ref,false,false,'one-time:'||p_job_id::text,
    'one_time',v_order.id
  );
  update faceontrend.one_time_orders set contact_email=lower(p_email),
    current_generation_job_id=p_job_id,entitlement_status='reserved',workflow_status='queued',updated_at=now()
  where id=p_order_id;
  return query select p_job_id,true;
end $$;

create or replace function faceontrend.complete_one_time_generation(p_job_id uuid)
returns boolean language plpgsql security definer set search_path='' as $$
begin
  update faceontrend.one_time_orders o set
    entitlement_status='consumed',
    workflow_status=case when o.delivery_mode='browser' then 'completed' else 'awaiting_delivery' end,
    delivery_status=case when o.delivery_mode='browser' then 'not_ready' else 'pending' end,
    delivery_next_attempt_at=case when o.delivery_mode='browser' then null else now() end,
    delivery_lease_token=null,delivery_lease_until=null,updated_at=now()
  from faceontrend.generation_jobs j
  where j.id=p_job_id and j.one_time_order_id=o.id and o.current_generation_job_id=j.id
    and o.entitlement_status='reserved' and j.status='succeeded';
  return found;
end $$;

-- Neon-only additions.
alter table faceontrend.credit_transactions drop constraint if exists credit_transactions_kind_check;
alter table faceontrend.credit_transactions add constraint credit_transactions_kind_check check (kind in ('hold','commit','refund','purchase','reversal'));
alter table faceontrend.payment_orders add column if not exists product_id text;
alter table faceontrend.payment_orders add column if not exists currency text not null default 'USD';
alter table faceontrend.payment_orders drop constraint if exists payment_orders_status_check;
alter table faceontrend.payment_orders add constraint payment_orders_status_check check (status in ('pending','paid','failed','refunded'));
alter table faceontrend.one_time_orders drop constraint if exists one_time_orders_payment_status_check;
alter table faceontrend.one_time_orders add constraint one_time_orders_payment_status_check check (payment_status in ('pending','paid','failed','expired','refunded'));
alter table faceontrend.one_time_orders drop constraint if exists one_time_orders_entitlement_status_check;
alter table faceontrend.one_time_orders add constraint one_time_orders_entitlement_status_check check (entitlement_status in ('pending_payment','available','reserved','consumed','action_required','expired','revoked'));

create or replace function faceontrend.commit_credits(p_user_id text,p_amount integer,p_ref text,p_idem text)
returns boolean language plpgsql security definer set search_path='' as $$
declare v_hold integer; v_existing record;
begin
 if p_amount < 0 then raise exception 'INVALID_AMOUNT'; end if;
 select -amount into v_hold from faceontrend.credit_transactions where user_id=p_user_id and kind='hold' and ref=p_ref order by created_at limit 1;
 if v_hold is null or v_hold <> p_amount then raise exception 'HOLD_NOT_FOUND_OR_MISMATCH'; end if;
 if exists(select 1 from faceontrend.credit_transactions where user_id=p_user_id and kind='refund' and ref=p_ref) then raise exception 'COMMIT_AFTER_REFUND'; end if;
 insert into faceontrend.credit_transactions(user_id,amount,kind,ref,idempotency_key) values(p_user_id,0,'commit',p_ref,p_idem) on conflict(idempotency_key) do nothing;
 if not found then
  select * into v_existing from faceontrend.credit_transactions where idempotency_key=p_idem;
  if v_existing.user_id<>p_user_id or v_existing.kind<>'commit' or v_existing.ref<>p_ref then raise exception 'IDEMPOTENCY_KEY_CONFLICT'; end if;
 end if;
 return true;
end; $$;

create or replace function faceontrend.reverse_credit_purchase(p_order_id uuid,p_idem text)
returns integer language plpgsql security definer set search_path='' as $$
declare v_order record; v_balance integer; v_reversal integer; v_existing record;
begin
 select * into v_order from faceontrend.payment_orders where id=p_order_id for update;
 if not found then raise exception 'ORDER_NOT_FOUND'; end if;
 if v_order.status='refunded' then return faceontrend.get_balance(v_order.user_id); end if;
 if v_order.status<>'paid' then raise exception 'ORDER_NOT_REFUNDABLE'; end if;
 select balance into v_balance from faceontrend.wallets where user_id=v_order.user_id for update;
 v_reversal:=least(coalesce(v_balance,0),v_order.credits);
 insert into faceontrend.credit_transactions(user_id,amount,kind,ref,idempotency_key)
 values(v_order.user_id,-v_reversal,'reversal',p_order_id::text,p_idem) on conflict(idempotency_key) do nothing;
 if not found then
  select * into v_existing from faceontrend.credit_transactions where idempotency_key=p_idem;
  if v_existing.user_id<>v_order.user_id or v_existing.kind<>'reversal' or v_existing.ref<>p_order_id::text then raise exception 'IDEMPOTENCY_KEY_CONFLICT'; end if;
  return faceontrend.get_balance(v_order.user_id);
 end if;
 update faceontrend.wallets set balance=balance-v_reversal,updated_at=now() where user_id=v_order.user_id returning balance into v_balance;
 update faceontrend.payment_orders set status='refunded',updated_at=now() where id=p_order_id;
 return v_balance;
end; $$;

-- =====================================================================
-- 历史 0002_guest_checkout_upload.sql 内容(faceontrend 版,并入全新库基线)
-- 历史文件仍指向旧 schema `pioneertemplate`,仅作记录,不再执行。
-- 全新数据库初始化时必须包含本段,否则 upload-after-payment 工作流缺失。
-- =====================================================================
alter table faceontrend.one_time_orders alter column photo_storage_ref drop not null;
alter table faceontrend.one_time_orders add column if not exists upload_after_payment boolean not null default false;
alter table faceontrend.one_time_orders drop constraint if exists one_time_orders_workflow_status_check;
alter table faceontrend.one_time_orders add constraint one_time_orders_workflow_status_check check (
 workflow_status in ('pending_payment','awaiting_email','awaiting_submission','awaiting_upload','queued','processing','awaiting_delivery','delivered','completed','generation_failed','action_required','expired')
);

create or replace function faceontrend.fulfill_one_time_order(
  p_order_id uuid, p_gateway_order_id text
) returns text language plpgsql security definer set search_path='' as $$
declare v_order faceontrend.one_time_orders%rowtype;
begin
  select * into v_order from faceontrend.one_time_orders where id=p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if v_order.payment_status='paid' then return 'duplicate'; end if;
  if v_order.payment_status<>'pending' then raise exception 'ORDER_NOT_PAYABLE'; end if;
  update faceontrend.one_time_orders set
    payment_status='paid', entitlement_status='available',
    workflow_status=case when v_order.delivery_mode='browser' and v_order.upload_after_payment then 'awaiting_upload' when v_order.delivery_mode='browser' then 'awaiting_submission' else 'awaiting_email' end,
    gateway_order_id=nullif(p_gateway_order_id,''),
    entitlement_expires_at=case
      when v_order.valid_days=0 then null
      else now()+make_interval(days=>v_order.valid_days)
    end,
    updated_at=now()
  where id=p_order_id;
  return 'fulfilled';
end $$;

create or replace function faceontrend.claim_browser_one_time_generation(
  p_order_id uuid, p_session_hash text, p_job_id uuid
) returns table(job_id uuid, created boolean)
language plpgsql security definer set search_path='' as $$
declare v_order faceontrend.one_time_orders%rowtype; v_status text;
begin
  select * into v_order from faceontrend.one_time_orders where id=p_order_id for update;
  if not found or v_order.anonymous_session_hash<>p_session_hash or v_order.delivery_mode<>'browser' then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if v_order.payment_status<>'paid' then raise exception 'PAYMENT_NOT_CONFIRMED'; end if;
  if v_order.entitlement_expires_at is not null and v_order.entitlement_expires_at<=now() then
    raise exception 'ENTITLEMENT_EXPIRED';
  end if;
  if v_order.current_generation_job_id is not null then
    select status into v_status from faceontrend.generation_jobs where id=v_order.current_generation_job_id;
    if v_status in ('queued','processing','succeeded') then
      return query select v_order.current_generation_job_id,false; return;
    end if;
  end if;
  if v_order.photo_storage_ref is null or length(v_order.photo_storage_ref)=0 then raise exception 'UPLOAD_REQUIRED'; end if;
  if v_order.entitlement_status<>'available' then raise exception 'ENTITLEMENT_NOT_AVAILABLE'; end if;
  insert into faceontrend.generation_jobs(
    id,user_id,template_id,quality,duration_seconds,aspect_ratio,credits_charged,
    credits_refunded,status,provider,photo_storage_ref,simulate_fail,mock,idempotency_key,
    purchase_mode,one_time_order_id
  ) values (
    p_job_id,null,v_order.template_id,v_order.resolution,v_order.duration_seconds,v_order.aspect_ratio,0,
    0,'queued','',v_order.photo_storage_ref,false,false,'one-time:'||p_job_id::text,
    'one_time',v_order.id
  );
  update faceontrend.one_time_orders set
    current_generation_job_id=p_job_id,entitlement_status='reserved',workflow_status='queued',updated_at=now()
  where id=p_order_id;
  return query select p_job_id,true;
end $$;

-- Attach only server-validated, moderated photos and reserve under the SAME order lock.
create or replace function faceontrend.claim_uploaded_one_time_generation(
 p_order_id uuid,p_session_hash text,p_job_id uuid,p_photo_ref text
) returns table(job_id uuid,created boolean)
language plpgsql security definer set search_path='' as $$
declare v_order faceontrend.one_time_orders%rowtype; v_status text;
begin
 select * into v_order from faceontrend.one_time_orders where id=p_order_id for update;
 if not found or v_order.anonymous_session_hash<>p_session_hash or v_order.delivery_mode<>'browser' or not v_order.upload_after_payment then raise exception 'ORDER_NOT_FOUND'; end if;
 if v_order.payment_status<>'paid' then raise exception 'PAYMENT_NOT_CONFIRMED'; end if;
 if v_order.entitlement_expires_at is not null and v_order.entitlement_expires_at<=now() then raise exception 'ENTITLEMENT_EXPIRED'; end if;
 if v_order.current_generation_job_id is not null then
  select status into v_status from faceontrend.generation_jobs where id=v_order.current_generation_job_id;
  if v_status in ('queued','processing','succeeded') then return query select v_order.current_generation_job_id,false; return; end if;
 end if;
 if v_order.entitlement_status<>'available' then raise exception 'ENTITLEMENT_NOT_AVAILABLE'; end if;
 if p_photo_ref is null or length(p_photo_ref)=0 then raise exception 'UPLOAD_REQUIRED'; end if;
 update faceontrend.one_time_orders set photo_storage_ref=p_photo_ref,updated_at=now() where id=p_order_id;
 return query select * from faceontrend.claim_browser_one_time_generation(p_order_id,p_session_hash,p_job_id);
end $$;
revoke execute on function faceontrend.claim_uploaded_one_time_generation(uuid,text,uuid,text) from public;

-- =====================================================================
-- 历史 0003_video_provider_settings.sql 内容(faceontrend 版,并入全新库基线)
-- =====================================================================
create table if not exists faceontrend.app_settings (
  key text primary key,
  value text not null,
  updated_by text not null,
  updated_at timestamptz not null default now(),
  constraint app_settings_key_check check (key in ('video_api_provider')),
  constraint app_settings_video_provider_check check (
    key <> 'video_api_provider' or value in ('bailian','seeapi')
  )
);

revoke all on table faceontrend.app_settings from public;

comment on table faceontrend.app_settings is
  'Server-only FaceOnTrend application settings. API credentials are never stored here.';

revoke all on schema faceontrend from public;
revoke all on all tables in schema faceontrend from public;
revoke all on all sequences in schema faceontrend from public;
revoke execute on all functions in schema faceontrend from public;

