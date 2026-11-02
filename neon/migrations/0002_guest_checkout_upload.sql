-- Incremental migration only. Existing orders retain their original input workflow.
alter table pioneertemplate.one_time_orders alter column photo_storage_ref drop not null;
alter table pioneertemplate.one_time_orders add column if not exists upload_after_payment boolean not null default false;
alter table pioneertemplate.one_time_orders drop constraint if exists one_time_orders_workflow_status_check;
alter table pioneertemplate.one_time_orders add constraint one_time_orders_workflow_status_check check (
 workflow_status in ('pending_payment','awaiting_email','awaiting_submission','awaiting_upload','queued','processing','awaiting_delivery','delivered','completed','generation_failed','action_required','expired')
);

create or replace function pioneertemplate.fulfill_one_time_order(
  p_order_id uuid, p_gateway_order_id text
) returns text language plpgsql security definer set search_path='' as $$
declare v_order pioneertemplate.one_time_orders%rowtype;
begin
  select * into v_order from pioneertemplate.one_time_orders where id=p_order_id for update;
  if not found then raise exception 'ORDER_NOT_FOUND'; end if;
  if v_order.payment_status='paid' then return 'duplicate'; end if;
  if v_order.payment_status<>'pending' then raise exception 'ORDER_NOT_PAYABLE'; end if;
  update pioneertemplate.one_time_orders set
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

create or replace function pioneertemplate.claim_browser_one_time_generation(
  p_order_id uuid, p_session_hash text, p_job_id uuid
) returns table(job_id uuid, created boolean)
language plpgsql security definer set search_path='' as $$
declare v_order pioneertemplate.one_time_orders%rowtype; v_status text;
begin
  select * into v_order from pioneertemplate.one_time_orders where id=p_order_id for update;
  if not found or v_order.anonymous_session_hash<>p_session_hash or v_order.delivery_mode<>'browser' then
    raise exception 'ORDER_NOT_FOUND';
  end if;
  if v_order.payment_status<>'paid' then raise exception 'PAYMENT_NOT_CONFIRMED'; end if;
  if v_order.entitlement_expires_at is not null and v_order.entitlement_expires_at<=now() then
    raise exception 'ENTITLEMENT_EXPIRED';
  end if;
  if v_order.current_generation_job_id is not null then
    select status into v_status from pioneertemplate.generation_jobs where id=v_order.current_generation_job_id;
    if v_status in ('queued','processing','succeeded') then
      return query select v_order.current_generation_job_id,false; return;
    end if;
  end if;
  if v_order.photo_storage_ref is null or length(v_order.photo_storage_ref)=0 then raise exception 'UPLOAD_REQUIRED'; end if;
  if v_order.entitlement_status<>'available' then raise exception 'ENTITLEMENT_NOT_AVAILABLE'; end if;
  insert into pioneertemplate.generation_jobs(
    id,user_id,template_id,quality,duration_seconds,aspect_ratio,credits_charged,
    credits_refunded,status,provider,photo_storage_ref,simulate_fail,mock,idempotency_key,
    purchase_mode,one_time_order_id
  ) values (
    p_job_id,null,v_order.template_id,v_order.resolution,v_order.duration_seconds,v_order.aspect_ratio,0,
    0,'queued','',v_order.photo_storage_ref,false,false,'one-time:'||p_job_id::text,
    'one_time',v_order.id
  );
  update pioneertemplate.one_time_orders set
    current_generation_job_id=p_job_id,entitlement_status='reserved',workflow_status='queued',updated_at=now()
  where id=p_order_id;
  return query select p_job_id,true;
end $$;

-- Attach only server-validated, moderated photos and reserve under the SAME order lock.
create or replace function pioneertemplate.claim_uploaded_one_time_generation(
 p_order_id uuid,p_session_hash text,p_job_id uuid,p_photo_ref text
) returns table(job_id uuid,created boolean)
language plpgsql security definer set search_path='' as $$
declare v_order pioneertemplate.one_time_orders%rowtype; v_status text;
begin
 select * into v_order from pioneertemplate.one_time_orders where id=p_order_id for update;
 if not found or v_order.anonymous_session_hash<>p_session_hash or v_order.delivery_mode<>'browser' or not v_order.upload_after_payment then raise exception 'ORDER_NOT_FOUND'; end if;
 if v_order.payment_status<>'paid' then raise exception 'PAYMENT_NOT_CONFIRMED'; end if;
 if v_order.entitlement_expires_at is not null and v_order.entitlement_expires_at<=now() then raise exception 'ENTITLEMENT_EXPIRED'; end if;
 if v_order.current_generation_job_id is not null then
  select status into v_status from pioneertemplate.generation_jobs where id=v_order.current_generation_job_id;
  if v_status in ('queued','processing','succeeded') then return query select v_order.current_generation_job_id,false; return; end if;
 end if;
 if v_order.entitlement_status<>'available' then raise exception 'ENTITLEMENT_NOT_AVAILABLE'; end if;
 if p_photo_ref is null or length(p_photo_ref)=0 then raise exception 'UPLOAD_REQUIRED'; end if;
 update pioneertemplate.one_time_orders set photo_storage_ref=p_photo_ref,updated_at=now() where id=p_order_id;
 return query select * from pioneertemplate.claim_browser_one_time_generation(p_order_id,p_session_hash,p_job_id);
end $$;
revoke execute on function pioneertemplate.claim_uploaded_one_time_generation(uuid,text,uuid,text) from public;
