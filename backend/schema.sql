-- Manna schema. Run in a NEW Supabase project: SQL Editor > New query > Run.
--
-- Tables, columns, types, defaults and links were read from the live project on
-- 2026-12-22. The API does not show the parts marked "assumed", so those may
-- differ from the live project.

-- Not used by the app yet.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade, -- link assumed
  full_name text,
  role text default 'viewer',
  created_at timestamptz default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  type text not null check (type in ('income', 'expense')), -- check assumed
  created_at timestamptz default now()
);

create table if not exists public.incharges (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  contact_no text,
  created_at timestamptz default now()
);

create table if not exists public.transactions (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('income', 'expense')), -- check assumed
  amount numeric not null,
  -- Assumed: deleting a category, incharge or profile keeps its transactions.
  category_id uuid references public.categories (id) on delete set null,
  description text,
  transaction_date date not null,
  payment_method text,
  reference_no text,
  recorded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz default now(),
  incharge_id uuid references public.incharges (id) on delete set null
);

-- Assumed.
create index if not exists transactions_date_idx on public.transactions (transaction_date);
create index if not exists transactions_category_idx on public.transactions (category_id);
create index if not exists transactions_incharge_idx on public.transactions (incharge_id);

-- Assumed: only the backend (service role) may access these tables.
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.incharges enable row level security;
alter table public.transactions enable row level security;

grant select, insert, update, delete
  on public.profiles, public.categories, public.incharges, public.transactions
  to service_role;

-- History of who added, changed or deleted what.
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

-- Deleted transactions, and monthly budgets.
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
