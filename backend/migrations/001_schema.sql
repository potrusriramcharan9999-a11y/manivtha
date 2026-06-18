create extension if not exists "pgcrypto";

create table if not exists public.school_college_transport_contract_m (
  id uuid primary key default gen_random_uuid(),
  institution_name text not null,
  institution_type text not null check (institution_type in ('School', 'College')),
  contact_person text not null,
  contact_phone text not null,
  route_name text not null,
  pickup_area text not null,
  drop_area text not null,
  vehicle_type text not null check (vehicle_type in ('Sedan', 'SUV', 'Tempo Traveller', 'Bus')),
  vehicle_count integer not null check (vehicle_count > 0),
  billing_cycle text not null check (billing_cycle in ('Monthly', 'Quarterly', 'Half-Yearly', 'Yearly')),
  monthly_amount numeric(12,2) not null check (monthly_amount > 0),
  start_date date not null,
  renewal_date date not null,
  status text not null check (status in ('Active', 'Pending Renewal', 'Completed', 'Archived')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  contract_code text unique not null,
  school_college_transport_contract_m_id uuid not null references public.school_college_transport_contract_m(id) on delete cascade,
  signed_date date not null,
  document_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  contract_id uuid not null references public.school_college_transport_contract_m(id) on delete cascade,
  billing_cycle text not null,
  amount numeric(12,2) not null check (amount > 0),
  due_date date not null,
  paid_date date,
  payment_status text not null check (payment_status in ('Due', 'Paid', 'Overdue')),
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_transport_contract_status on public.school_college_transport_contract_m(status);
create index if not exists idx_transport_contract_renewal on public.school_college_transport_contract_m(renewal_date);
create index if not exists idx_transport_contract_search on public.school_college_transport_contract_m using gin (to_tsvector('english', institution_name || ' ' || route_name || ' ' || billing_cycle));
create index if not exists idx_payments_contract on public.payments(contract_id);
create index if not exists idx_payments_due_date on public.payments(due_date);

create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists set_transport_contract_updated_at on public.school_college_transport_contract_m;
create trigger set_transport_contract_updated_at
before update on public.school_college_transport_contract_m
for each row execute function public.set_updated_at();

drop trigger if exists set_contracts_updated_at on public.contracts;
create trigger set_contracts_updated_at
before update on public.contracts
for each row execute function public.set_updated_at();

drop trigger if exists set_payments_updated_at on public.payments;
create trigger set_payments_updated_at
before update on public.payments
for each row execute function public.set_updated_at();

alter table public.school_college_transport_contract_m enable row level security;
alter table public.contracts enable row level security;
alter table public.payments enable row level security;

create policy "service role manages transport contracts"
on public.school_college_transport_contract_m
for all using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

create policy "service role manages contracts"
on public.contracts
for all using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

create policy "service role manages payments"
on public.payments
for all using (auth.role() = 'service_role')
with check (auth.role() = 'service_role');

