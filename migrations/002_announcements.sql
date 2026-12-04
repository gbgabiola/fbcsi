create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 120),
  body text not null check (length(btrim(body)) between 1 and 5000),
  status text not null default 'draft' check (status in ('draft', 'published', 'archived')),
  published_at timestamptz,
  expires_at timestamptz,
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);
alter table public.announcements enable row level security;
revoke all on public.announcements from public;
create index if not exists announcements_public_feed on public.announcements (published_at desc, id desc) where status = 'published';
create index if not exists announcements_admin_list on public.announcements (updated_at desc, id desc);
