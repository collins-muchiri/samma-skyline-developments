-- Apply after supabase-schema.sql in the Supabase SQL Editor.
-- Visitor analytics stores only an aggregate total and timestamp.

create table if not exists public.site_metrics (
 id smallint primary key check (id=1),
 total_visits bigint not null default 0 check (total_visits>=0),
 updated_at timestamptz not null default now()
);
insert into public.site_metrics (id,total_visits) values (1,0) on conflict (id) do nothing;
alter table public.site_metrics enable row level security;
revoke all on public.site_metrics from public,anon,authenticated;
grant select,insert,update,delete on public.site_metrics to service_role;

create or replace function public.increment_site_visits()
returns table(total_visits bigint,updated_at timestamptz)
language sql security definer set search_path=public,pg_temp
as $$
 update public.site_metrics
 set total_visits=site_metrics.total_visits+1,updated_at=now()
 where id=1
 returning site_metrics.total_visits,site_metrics.updated_at;
$$;
revoke all on function public.increment_site_visits() from public,anon,authenticated;
grant execute on function public.increment_site_visits() to service_role;

create table if not exists public.site_videos (
 id uuid primary key default gen_random_uuid(),
 title text not null check(length(trim(title)) between 1 and 120),
 youtube_id text not null unique check(youtube_id ~ '^[A-Za-z0-9_-]{11}$'),
 category text not null default 'Company updates',
 description text not null default '',
 sort_order integer not null default 0 check(sort_order between 0 and 999),
 published boolean not null default false,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
alter table public.site_videos enable row level security;
revoke all on public.site_videos from public,anon,authenticated;
grant select,insert,update,delete on public.site_videos to service_role;
drop trigger if exists site_videos_updated_at on public.site_videos;
create trigger site_videos_updated_at before update on public.site_videos
for each row execute function public.set_updated_at();

comment on table public.site_metrics is 'Aggregate visitor browser-tab session counter. No direct visitor identifiers are stored.';
comment on table public.site_videos is 'Administrator-managed YouTube video library; public retrieval is mediated by a read-only API endpoint.';
