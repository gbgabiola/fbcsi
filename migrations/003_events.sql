create table if not exists public.church_events (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 120),
  description text not null check (length(btrim(description)) between 1 and 3000),
  location text not null check (length(btrim(location)) between 1 and 200),
  status text not null default 'draft' check (status in ('draft', 'published', 'cancelled', 'archived')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  recurrence text not null default 'none' check (recurrence in ('none', 'weekly')),
  recurrence_until date,
  skipped_dates jsonb not null default '[]'::jsonb check (jsonb_typeof(skipped_dates) = 'array' and jsonb_array_length(skipped_dates) <= 53),
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at > starts_at and ends_at <= starts_at + interval '7 days'),
  check ((recurrence = 'none' and recurrence_until is null and skipped_dates = '[]'::jsonb) or
    (recurrence = 'weekly' and recurrence_until is not null and recurrence_until >= (starts_at at time zone 'Asia/Manila')::date and recurrence_until <= (starts_at at time zone 'Asia/Manila')::date + 366))
);
alter table public.church_events enable row level security;
revoke all on public.church_events from public;
create index if not exists church_events_calendar on public.church_events (starts_at, id) where status in ('published', 'cancelled');
create index if not exists church_events_admin on public.church_events (updated_at desc, id desc);
