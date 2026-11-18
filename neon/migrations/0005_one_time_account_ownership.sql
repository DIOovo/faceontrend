-- Nullable ownership preserves existing anonymous orders and payment snapshots.
alter table faceontrend.one_time_orders
  add column if not exists owner_user_id text references faceontrend.users(id);
create index if not exists one_time_orders_owner_idx
  on faceontrend.one_time_orders(owner_user_id, created_at desc)
  where owner_user_id is not null;
