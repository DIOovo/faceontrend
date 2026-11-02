-- Rename the existing business schema in place. The caller owns the transaction
-- and must hold the shared migration advisory lock before executing this file.
-- This migration changes database object names only; it does not rewrite rows.

do $migration$
declare
  source_schema text;
  table_count integer;
  function_count integer;
  table_list text;
  item record;
  rewritten_definition text;
begin
  if to_regnamespace('pioneertemplate') is not null
     and to_regnamespace('faceontrend') is not null then
    raise exception 'SOURCE_AND_TARGET_SCHEMAS_BOTH_EXIST';
  elsif to_regnamespace('pioneertemplate') is not null then
    source_schema := 'pioneertemplate';
  elsif to_regnamespace('faceontrend') is not null then
    source_schema := 'faceontrend';
  else
    raise exception 'BUSINESS_SCHEMA_NOT_FOUND';
  end if;

  select count(*) into table_count
  from information_schema.tables
  where table_schema = source_schema and table_type = 'BASE TABLE';

  select count(*) into function_count
  from pg_proc p
  join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = source_schema;

  if table_count <> 12 or function_count <> 20 then
    raise exception 'SCHEMA_BASELINE_MISMATCH tables=% functions=%', table_count, function_count;
  end if;

  select string_agg(format('%I.%I', table_schema, table_name), ', ' order by table_name)
    into table_list
  from information_schema.tables
  where table_schema = source_schema and table_type = 'BASE TABLE';
  execute 'lock table ' || table_list || ' in access exclusive mode';

  if source_schema = 'pioneertemplate' then
    alter schema pioneertemplate rename to faceontrend;
  end if;

  -- PostgreSQL preserves object OIDs and dependencies during ALTER SCHEMA, but
  -- PL/pgSQL bodies are stored as text. Rewrite only qualified SQL identifiers.
  -- The production audit confirmed there are no old-name string literals.
  for item in
    select p.oid
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'faceontrend'
    order by p.oid
  loop
    rewritten_definition := replace(
      pg_get_functiondef(item.oid),
      'pioneertemplate.',
      'faceontrend.'
    );
    execute rewritten_definition;
  end loop;

  if exists (
    select 1
    from pg_proc p
    join pg_namespace n on n.oid = p.pronamespace
    where n.nspname = 'faceontrend'
      and p.prosrc like '%pioneertemplate.%'
  ) then
    raise exception 'OLD_SCHEMA_FUNCTION_REFERENCE_REMAINS';
  end if;
end
$migration$;

comment on schema faceontrend is
  'FaceOnTrend production business schema; renamed in place from pioneertemplate with data and object identities preserved';
