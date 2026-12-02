-- NOTE: the live Supabase project (ref qxqqutcthmzmzcjohwjy) uses an app-shaped schema
-- (properties: title/location/city/type/status/price text/beds/baths/size/image/images jsonb/featured/badge; enquiries: name/phone/email/kind/location/message/handled).
-- This file documents the original staff-role design and is superseded for the live project; do not re-run it there.
-- SAMMA SKYLINE DEVELOPMENTS — Supabase PostgreSQL schema
-- Run in Supabase SQL Editor after creating a new project.
create extension if not exists pgcrypto;

create type public.app_role as enum ('admin','manager','agent');
create type public.property_type as enum ('Residential','Commercial','Land');
create type public.property_status as enum ('Draft','For Sale','For Rent','Under Offer','Sold','Let');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  role public.app_role not null default 'agent',
  phone text,
  created_at timestamptz not null default now()
);

create table public.properties (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text unique,
  location text not null,
  county text,
  type public.property_type not null,
  status public.property_status not null default 'Draft',
  price numeric(14,2),
  currency text not null default 'KES',
  description text,
  features jsonb not null default '[]'::jsonb,
  cover_image text,
  gallery jsonb not null default '[]'::jsonb,
  bedrooms integer,
  bathrooms integer,
  land_size text,
  owner_contact text,
  created_by uuid references public.profiles(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.enquiries (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null,
  email text,
  enquiry_type text not null default 'General',
  message text not null,
  property_id uuid references public.properties(id) on delete set null,
  status text not null default 'New' check (status in ('New','Contacted','Qualified','Closed','Spam')),
  assigned_to uuid references public.profiles(id),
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

alter table public.profiles enable row level security;
alter table public.properties enable row level security;
alter table public.enquiries enable row level security;
alter table public.audit_logs enable row level security;

-- Profiles: staff can view their own profile; admin/manager can view staff.
create policy "profile self read" on public.profiles for select to authenticated
using (id = auth.uid() or public.is_manager_or_admin());
create policy "admin manage profiles" on public.profiles for all to authenticated
using (public.current_app_role() = 'admin') with check (public.current_app_role() = 'admin');

-- Published property data is public; staff can read drafts.
create policy "public read active properties" on public.properties for select to anon, authenticated
using (status in ('For Sale','For Rent','Under Offer','Sold','Let') or public.is_staff());
create policy "staff insert properties" on public.properties for insert to authenticated
with check (public.is_staff() and created_by = auth.uid());
create policy "staff update properties" on public.properties for update to authenticated
using (public.is_staff()) with check (public.is_staff());
create policy "manager delete properties" on public.properties for delete to authenticated
using (public.is_manager_or_admin());

-- Public can submit an enquiry. Staff can view and manage enquiries.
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

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end; $$;
create trigger properties_updated_at before update on public.properties
for each row execute function public.set_updated_at();

-- IMPORTANT: create the first auth user in Supabase Authentication, then insert its profile.
-- Replace UUID and name below with the created user's actual values.
-- insert into public.profiles(id, full_name, role) values ('AUTH-USER-UUID','Founder / CEO','admin');


-- Customer feedback, review moderation and complaint handling.
create table if not exists public.customer_feedback (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) between 2 and 100),
  email text not null,
  category text not null check (category in ('Property Sales','Land Advisory','Property Development','Construction Management','Design Coordination','Real Estate Investment','Property Management','Customer Service')),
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
alter table public.customer_feedback enable row level security;
create policy "public submit feedback" on public.customer_feedback for insert to anon, authenticated
with check (moderation_status = 'Pending' and verified_customer = false and company_response is null and length(trim(message)) >= 15);
create policy "public read approved reviews" on public.customer_feedback for select to anon, authenticated
using (feedback_type = 'Review' and moderation_status = 'Approved');
create policy "staff read all feedback" on public.customer_feedback for select to authenticated
using (public.is_staff());
create policy "staff moderate feedback" on public.customer_feedback for update to authenticated
using (public.is_staff()) with check (public.is_staff());
create policy "manager delete feedback" on public.customer_feedback for delete to authenticated
using (public.is_manager_or_admin());
create trigger customer_feedback_updated_at before update on public.customer_feedback
for each row execute function public.set_updated_at();
