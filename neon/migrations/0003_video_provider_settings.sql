-- Additive provider selection storage. Existing jobs already carry their own
-- provider column and are intentionally not rewritten.
create table if not exists pioneertemplate.app_settings (
  key text primary key,
  value text not null,
  updated_by text not null,
  updated_at timestamptz not null default now(),
  constraint app_settings_key_check check (key in ('video_api_provider')),
  constraint app_settings_video_provider_check check (
    key <> 'video_api_provider' or value in ('bailian','seeapi')
  )
);

revoke all on table pioneertemplate.app_settings from public;

comment on table pioneertemplate.app_settings is
  'Server-only PioneerTemplate application settings. API credentials are never stored here.';
