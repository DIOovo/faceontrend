-- Emergency rollback for 0004_faceontrend_schema_rename.sql.
-- Execute with the old application write paths paused and inside one transaction.

do $rollback$
declare
  table_count integer;
  function_count integer;
  table_list text;
  item record;
  rewritten_definition text;
begin
  if to_regnamespace('faceontrend') is null then
    raise exception 'FACEONTREND_SCHEMA_NOT_FOUND';
  end if;
  if to_regnamespace('pioneertemplate') is not null then
    raise exception 'ROLLBACK_TARGET_SCHEMA_ALREADY_EXISTS';
  end if;

  select count(*) into table_count
  from information_schema.tables
  where table_schema = 'faceontrend' and table_type = 'BASE TABLE';

  select count(*) into function_count
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'faceontrend';

  if table_count <> 12 or function_count <> 20 then
    raise exception 'SCHEMA_BASELINE_MISMATCH tables=% functions=%', table_count, function_count;
  end if;

  select string_agg(format('%I.%I', table_schema, table_name), ', ' order by table_name)
    into table_list
  from information_schema.tables
  where table_schema = 'faceontrend' and table_type = 'BASE TABLE';
  execute 'lock table ' || table_list || ' in access exclusive mode';

  alter schema faceontrend rename to pioneertemplate;

  for item in
    select p.oid
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'pioneertemplate'
    order by p.oid
  loop
    rewritten_definition := replace(
      pg_get_functiondef(item.oid),
      'faceontrend.',
      'pioneertemplate.'
    );
    execute rewritten_definition;
  end loop;

  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'pioneertemplate'
      and p.prosrc like '%faceontrend.%'
  ) then
    raise exception 'NEW_SCHEMA_FUNCTION_REFERENCE_REMAINS';
  end if;

  delete from pioneertemplate.schema_migrations
  where name = '0004_faceontrend_schema_rename.sql';
end
$rollback$;

comment on schema pioneertemplate is
  'PioneerTemplate production business schema; restored by the FaceOnTrend migration rollback';
