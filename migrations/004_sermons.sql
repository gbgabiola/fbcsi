create table if not exists public.sermons (
  id uuid primary key default gen_random_uuid(),
  title text not null check (length(btrim(title)) between 1 and 160),
  speaker text not null check (length(btrim(speaker)) between 1 and 120),
  passage text not null check (length(btrim(passage)) between 1 and 160),
  series text not null default '' check (length(series) <= 120),
  description text not null check (length(btrim(description)) between 1 and 3000),
  message_date date not null check (message_date between date '0001-01-01' and date '9999-12-31'),
  video_id text not null check (video_id ~ '^[A-Za-z0-9_-]{11}$'),
  status text not null default 'draft' check (status in ('draft','published','archived')),
  published_at timestamptz,
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (status <> 'published' or published_at is not null)
);
alter table public.sermons enable row level security;
revoke all on public.sermons from public;
create index if not exists sermons_public_order on public.sermons (message_date desc,id desc) where status='published';
create index if not exists sermons_admin_order on public.sermons (updated_at desc,id desc);
