-- Manna schema, inferred from the backend controllers and frontend forms.
-- Run in a new Supabase project: SQL Editor > New query > Run.

create table if not exists public.categories (
  id bigint generated always as identity primary key,
  name text not null,
  type text not null check (type in ('income', 'expense')),
  created_at timestamptz not null default now()
);

create table if not exists public.incharges (
  id bigint generated always as identity primary key,
  name text not null,
  contact_no text,
  created_at timestamptz not null default now()
);

create table if not exists public.transactions (
  id bigint generated always as identity primary key,
  type text not null check (type in ('income', 'expense')),
  amount numeric(12, 2) not null,
  -- Deleting a category or incharge keeps its transactions.
  category_id bigint references public.categories (id) on delete set null,
  incharge_id bigint references public.incharges (id) on delete set null,
  description text,
  transaction_date date not null,
  payment_method text,
  reference_no text,
  created_at timestamptz not null default now()
);

create index if not exists transactions_date_idx on public.transactions (transaction_date);
create index if not exists transactions_category_idx on public.transactions (category_id);
create index if not exists transactions_incharge_idx on public.transactions (incharge_id);

-- Only the backend (service role) may access these tables.
alter table public.categories enable row level security;
alter table public.incharges enable row level security;
alter table public.transactions enable row level security;

grant select, insert, update, delete
  on public.categories, public.incharges, public.transactions
  to service_role;
