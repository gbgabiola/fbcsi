create table if not exists public.church_settings (
  singleton boolean primary key default true check (singleton),
  "values" jsonb not null default '{}'::jsonb check (jsonb_typeof("values") = 'object'),
  revision integer not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.church_settings enable row level security;
revoke all on public.church_settings from public;
insert into public.church_settings (singleton) values (true) on conflict do nothing;
