-- Adds the trash for deleted transactions, and monthly budgets.
-- Supabase: SQL Editor > New query > paste this file > Run. Safe to run twice.
-- It only adds new tables. Existing records are not touched.

create table if not exists public.trash (
  id uuid primary key, -- the id the transaction had
  deleted_at timestamptz not null default now(),
  deleted_by uuid not null,
  deleted_by_name text not null,
  category_name text,
  record jsonb not null -- the full transaction, used to restore it
);

create index if not exists trash_deleted_idx on public.trash (deleted_at desc);

create table if not exists public.budgets (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null unique references public.categories (id) on delete cascade,
  amount numeric not null check (amount > 0)
);

-- Only the backend may use these tables.
alter table public.trash enable row level security;
alter table public.budgets enable row level security;
revoke all on public.trash, public.budgets from anon, authenticated;
grant select, insert, update, delete on public.trash, public.budgets to service_role;
