-- Parvathi LocalWeb Studio · Studio Desk CRM
-- Run this entire file in Supabase Dashboard → SQL Editor.
-- Access is restricted to authenticated users and each user's own rows.

create extension if not exists pgcrypto;

create table if not exists public.studio_leads (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 100),
  phone text not null check (char_length(phone) between 3 and 25),
  email text not null default '' check (char_length(email) <= 120),
  business text not null default '' check (char_length(business) <= 120),
  source text not null default 'WhatsApp'
    check (source in ('WhatsApp','Phone call','Website form','Referral','Instagram / social','Other')),
  service text not null default 'Business website'
    check (service in ('Business website','One-page website','Multi-page website','AI-enhanced website','Website redesign','Other')),
  project_value numeric(12,2) not null default 0 check (project_value >= 0),
  status text not null default 'New'
    check (status in ('New','Contacted','Quote sent','Follow-up','Won','In progress','Completed','Lost')),
  follow_up date,
  notes text not null default '' check (char_length(notes) <= 1200),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists studio_leads_owner_created_idx
  on public.studio_leads (owner_id, created_at desc);
create index if not exists studio_leads_owner_status_idx
  on public.studio_leads (owner_id, status);

create table if not exists public.studio_quotes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  lead_id uuid,
  quote_number text not null,
  customer_name text not null check (char_length(customer_name) between 1 and 100),
  customer_phone text not null default '' check (char_length(customer_phone) <= 25),
  customer_email text not null default '' check (char_length(customer_email) <= 120),
  customer_business text not null default '' check (char_length(customer_business) <= 120),
  package_name text not null default 'Custom project' check (char_length(package_name) <= 120),
  quote_date date not null default current_date,
  valid_until date,
  items jsonb not null default '[]'::jsonb check (jsonb_typeof(items) = 'array'),
  subtotal numeric(12,2) not null default 0 check (subtotal >= 0),
  discount numeric(12,2) not null default 0 check (discount >= 0),
  tax_rate numeric(5,2) not null default 0 check (tax_rate >= 0 and tax_rate <= 100),
  tax_amount numeric(12,2) not null default 0 check (tax_amount >= 0),
  total numeric(12,2) not null default 0 check (total >= 0),
  terms text not null default '' check (char_length(terms) <= 3000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint studio_quotes_owner_number_unique unique (owner_id, quote_number)
);

create index if not exists studio_quotes_owner_created_idx
  on public.studio_quotes (owner_id, created_at desc);

alter table public.studio_leads enable row level security;
alter table public.studio_quotes enable row level security;

grant usage on schema public to authenticated;

revoke all on table public.studio_leads from public, anon;
revoke all on table public.studio_quotes from public, anon;
grant select, insert, update, delete on table public.studio_leads to authenticated;
grant select, insert, update, delete on table public.studio_quotes to authenticated;

drop policy if exists "Studio users read their own leads" on public.studio_leads;
create policy "Studio users read their own leads"
  on public.studio_leads for select to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Studio users insert their own leads" on public.studio_leads;
create policy "Studio users insert their own leads"
  on public.studio_leads for insert to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Studio users update their own leads" on public.studio_leads;
create policy "Studio users update their own leads"
  on public.studio_leads for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Studio users delete their own leads" on public.studio_leads;
create policy "Studio users delete their own leads"
  on public.studio_leads for delete to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Studio users read their own quotes" on public.studio_quotes;
create policy "Studio users read their own quotes"
  on public.studio_quotes for select to authenticated
  using ((select auth.uid()) = owner_id);

drop policy if exists "Studio users insert their own quotes" on public.studio_quotes;
create policy "Studio users insert their own quotes"
  on public.studio_quotes for insert to authenticated
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Studio users update their own quotes" on public.studio_quotes;
create policy "Studio users update their own quotes"
  on public.studio_quotes for update to authenticated
  using ((select auth.uid()) = owner_id)
  with check ((select auth.uid()) = owner_id);

drop policy if exists "Studio users delete their own quotes" on public.studio_quotes;
create policy "Studio users delete their own quotes"
  on public.studio_quotes for delete to authenticated
  using ((select auth.uid()) = owner_id);

-- No public/anonymous table access is granted. The browser's publishable key
-- is safe to expose only because these RLS policies are enabled.
