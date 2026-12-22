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
