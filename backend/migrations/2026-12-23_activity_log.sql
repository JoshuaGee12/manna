-- Adds the history of who added, changed or deleted what.
-- Supabase: SQL Editor > New query > paste this file > Run. Safe to run twice.
-- It only adds a new table. Existing records are not touched.

create table if not exists public.activity_log (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  -- Not linked to accounts, so history stays even if an account is deleted.
  user_id uuid not null,
  user_name text not null,
  action text not null,
  item_type text not null,
  item_id uuid,
  summary text,
  details jsonb
);

create index if not exists activity_log_created_idx
  on public.activity_log (created_at desc);

-- The backend can add and read history, but nothing can edit or erase it.
alter table public.activity_log enable row level security;
revoke all on public.activity_log from anon, authenticated, service_role;
grant select, insert on public.activity_log to service_role;
