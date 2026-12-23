-- Adds member loans and their payments.
-- Supabase: SQL Editor > New query > paste this file > Run. Safe to run twice.
-- It only adds new tables. Existing records are not touched.

create table if not exists public.loans (
  id uuid primary key default gen_random_uuid(),
  borrower text not null,
  amount numeric(14, 2) not null check (amount > 0),
  loan_date date not null,
  -- Whose fund the money came from.
  incharge_id uuid references public.incharges (id) on delete set null,
  payment_method text,
  purpose text,
  recorded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.loan_payments (
  id uuid primary key default gen_random_uuid(),
  -- A loan that has payments cannot be deleted.
  loan_id uuid not null references public.loans (id) on delete restrict,
  amount numeric(14, 2) not null check (amount > 0),
  payment_date date not null,
  payment_method text,
  recorded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists loan_payments_loan_idx on public.loan_payments (loan_id);

-- Refuses a payment above what is still owed. Locking the loan makes payments
-- saved at the same moment wait for each other.
create or replace function public.check_loan_payment() returns trigger
language plpgsql set search_path = '' as $$
declare
  owed numeric;
begin
  select amount into owed from public.loans where id = new.loan_id for update;
  select owed - coalesce(sum(amount), 0) into owed
    from public.loan_payments where loan_id = new.loan_id and id <> new.id;
  if new.amount > owed then
    raise exception 'Payment is more than the balance' using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists loan_payment_limit on public.loan_payments;
create trigger loan_payment_limit
  before insert or update on public.loan_payments
  for each row execute function public.check_loan_payment();

-- Only the backend may use these tables.
alter table public.loans enable row level security;
alter table public.loan_payments enable row level security;
revoke all on public.loans, public.loan_payments from anon, authenticated;
grant select, insert, update, delete on public.loans, public.loan_payments to service_role;
