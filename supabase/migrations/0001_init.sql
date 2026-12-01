-- SAMMA SKYLINE — canonical Supabase schema (v2)
-- Aligned to frontend contract: assets/js/backend.js + app.js + admin-dashboard.js
-- Safe on an empty project. Supersedes the earlier enum-based draft (never applied).

create extension if not exists pgcrypto;

create type public.app_role as enum ('admin','manager','agent');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default 'Staff',
  role public.app_role not null default 'agent',
  phone text,
  created_at timestamptz not null default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  location text not null default '',
  city text,
  type text not null default 'Residential'
    check (type in ('Residential','Apartments','Commercial','Land')),
  status text not null default 'For Sale'
    check (status in ('Draft','For Sale','To Let','For Rent','Under Offer','Sold','Let')),
  price text not null default 'Price on request',
  beds integer not null default 0,
  baths integer not null default 0,
  size text,
  image text,
  images jsonb not null default '[]'::jsonb,
  description text,
  featured boolean not null default false,
  badge text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  kind text,
  location text,
  message text not null,
  handled boolean not null default false,
  property_id uuid references public.properties(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.audit_logs (
  id bigint generated always as identity primary key,
  actor uuid references public.profiles(id),
  action text not null,
  entity text not null,
  entity_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create table public.customer_feedback (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 100),
  email text not null,
  category text not null,
  feedback_type text not null default 'Review' check (feedback_type in ('Review','Complaint')),
  rating smallint not null check (rating between 1 and 5),
  reference text,
  message text not null check (length(trim(message)) between 15 and 2000),
  moderation_status text not null default 'Pending' check (moderation_status in ('Pending','Approved','Rejected')),
  verified_customer boolean not null default false,
  company_response text,
  complaint_status text check (complaint_status in ('Open','In progress','Resolved','Closed')),
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index properties_status_idx on public.properties (status);
create index properties_city_idx on public.properties (city);
create index enquiries_created_idx on public.enquiries (created_at desc);

create or replace function public.current_app_role()
returns public.app_role language sql stable security definer
set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_staff()
returns boolean language sql stable security definer
set search_path = public
as $$ select exists(select 1 from public.profiles where id = auth.uid()) $$;

create or replace function public.is_manager_or_admin()
returns boolean language sql stable security definer
set search_path = public
as $$ select exists(select 1 from public.profiles where id = auth.uid() and role in ('admin','manager')) $$;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;

create or replace function public.set_property_slug()
returns trigger language plpgsql as $$
begin
  if coalesce(new.slug,'') = '' then
    new.slug := lower(regexp_replace(new.title, '[^a-zA-Z0-9]+', '-', 'g'))
      || '-' || substr(new.id::text, 1, 6);
  end if;
  return new;
end $$;

-- ---------- Row Level Security ----------
alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.enquiries enable row level security;
alter table public.audit_logs enable row level security;
alter table public.customer_feedback enable row level security;

create policy "profile self read" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_manager_or_admin());
create policy "profile self create" on public.profiles for insert to authenticated
with check (id = auth.uid());
create policy "admin manage profiles" on public.profiles for update to authenticated
using (public.current_app_role() = 'admin') with check (public.current_app_role() = 'admin');

create policy "public read active properties" on public.properties for select to anon, authenticated
using (status <> 'Draft' or public.is_staff());
create policy "staff insert properties" on public.properties for insert to authenticated
with check (public.is_staff());
create policy "staff update properties" on public.properties for update to authenticated
using (public.is_staff()) with check (public.is_staff());
create policy "manager delete properties" on public.properties for delete to authenticated
using (public.is_manager_or_admin());

create policy "public submit enquiry" on public.enquiries for insert to anon, authenticated
with check (length(trim(name)) > 1 and length(trim(phone)) > 5 and length(trim(message)) > 2);
create policy "staff read enquiries" on public.enquiries for select to authenticated
using (public.is_staff());
create policy "staff update enquiries" on public.enquiries for update to authenticated
using (public.is_staff()) with check (public.is_staff());
create policy "manager delete enquiries" on public.enquiries for delete to authenticated
using (public.is_manager_or_admin());

create policy "admin read audit logs" on public.audit_logs for select to authenticated
using (public.current_app_role() = 'admin');
create policy "staff write audit logs" on public.audit_logs for insert to authenticated
with check (actor = auth.uid() and public.is_staff());

create policy "public submit feedback" on public.customer_feedback for insert to anon, authenticated
with check (moderation_status = 'Pending' and verified_customer = false
  and company_response is null and length(trim(message)) >= 15);
create policy "public read approved reviews" on public.customer_feedback for select to anon, authenticated
using (feedback_type = 'Review' and moderation_status = 'Approved');
create policy "staff read all feedback" on public.customer_feedback for select to authenticated
using (public.is_staff());
create policy "staff moderate feedback" on public.customer_feedback for update to authenticated
using (public.is_staff()) with check (public.is_staff());
create policy "manager delete feedback" on public.customer_feedback for delete to authenticated
using (public.is_manager_or_admin());

create trigger properties_updated_at before update on public.properties
for each row execute function public.set_updated_at();
create trigger customer_feedback_updated_at before update on public.customer_feedback
for each row execute function public.set_updated_at();
create trigger properties_slug before insert on public.properties
for each row execute function public.set_property_slug();
