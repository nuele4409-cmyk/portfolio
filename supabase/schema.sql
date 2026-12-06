-- ═══════════════════════════════════════════════════════════════════════════
--  Portfolio CMS + analytics schema for Supabase. Safe to run more than once.
--  Run it in Supabase → SQL Editor, then run seed.sql to load the starter projects,
--  then add your admin email at the bottom (see "Admin access").
-- ═══════════════════════════════════════════════════════════════════════════

create extension if not exists pgcrypto with schema extensions;
create schema if not exists private;          -- not exposed through the API
revoke all on schema private from anon, authenticated;

-- ─────────────────────────────── Admin access ───────────────────────────────
create table if not exists public.admins (
  email text primary key check (email = lower(email))
);
alter table public.admins enable row level security;   -- no policies: unreadable from the API

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where email = lower(coalesce(auth.jwt() ->> 'email', '')));
$$;

-- Only allow-listed emails can create an account; theirs is confirmed straight away
-- (so no confirmation email / redirect setup is needed). Everyone else is refused.
create or replace function private.gate_signup() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.admins where email = lower(new.email)) then
    raise exception 'Sign-ups are closed';
  end if;
  new.email_confirmed_at := coalesce(new.email_confirmed_at, now());
  return new;
end $$;
drop trigger if exists gate_signup on auth.users;
create trigger gate_signup before insert on auth.users for each row execute function private.gate_signup();
grant usage on schema private to supabase_auth_admin;
grant execute on function private.gate_signup() to supabase_auth_admin;

-- ───────────────────────────────── Content ─────────────────────────────────
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  slug        text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  position    integer not null default 0,
  published   boolean not null default true,
  data        jsonb not null,                 -- the project, in the same shape as src/data/portfolio.ts
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
alter table public.projects enable row level security;
drop policy if exists "read published projects" on public.projects;
create policy "read published projects" on public.projects for select using (published or public.is_admin());
drop policy if exists "admin manages projects" on public.projects;
create policy "admin manages projects" on public.projects for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create table if not exists public.settings (
  key         text primary key,
  value       jsonb not null,
  updated_at  timestamptz not null default now()
);
alter table public.settings enable row level security;
drop policy if exists "read settings" on public.settings;
create policy "read settings" on public.settings for select using (true);
drop policy if exists "admin manages settings" on public.settings;
create policy "admin manages settings" on public.settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

create or replace function private.touch_updated_at() returns trigger language plpgsql as $$
begin new.updated_at := now(); return new; end $$;
drop trigger if exists touch on public.projects;
create trigger touch before update on public.projects for each row execute function private.touch_updated_at();
drop trigger if exists touch on public.settings;
create trigger touch before update on public.settings for each row execute function private.touch_updated_at();

-- ─────────────────────────────── Photo storage ───────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640,
        array['image/jpeg','image/png','image/webp','image/avif','image/gif','image/svg+xml','application/pdf'])
on conflict (id) do update set public = true, file_size_limit = excluded.file_size_limit,
                               allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media: admin upload" on storage.objects;
create policy "media: admin upload" on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists "media: admin update" on storage.objects;
create policy "media: admin update" on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media: admin delete" on storage.objects;
create policy "media: admin delete" on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
drop policy if exists "media: admin list" on storage.objects;
create policy "media: admin list" on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.is_admin());

-- ──────────────────────────────── Analytics ────────────────────────────────
create table if not exists public.page_views (
  id          bigint generated always as identity primary key,
  created_at  timestamptz not null default now(),
  visitor     text not null,      -- sha256(browser's random id, or ip | user agent, + salt of the Nigeria day): anonymous, changes daily
  session     text,
  path        text not null,
  referrer    text,
  source      text,
  country     text,               -- ISO code, e.g. NG
  region      text,
  city        text,
  device      text,
  browser     text,
  os          text,
  duration    integer             -- seconds the page was actually visible
);
create index if not exists page_views_created_at on public.page_views (created_at desc);
create index if not exists page_views_visitor on public.page_views (visitor, created_at);
alter table public.page_views enable row level security;
drop policy if exists "admin reads views" on public.page_views;
create policy "admin reads views" on public.page_views for select to authenticated using (public.is_admin());
drop policy if exists "admin clears views" on public.page_views;
create policy "admin clears views" on public.page_views for delete to authenticated using (public.is_admin());

create table if not exists private.salts (
  day   date primary key,
  salt  bytea not null default extensions.gen_random_bytes(16)
);

create or replace function public.track_view(
  p_ip text, p_ua text, p_path text, p_referrer text, p_source text,
  p_country text, p_region text, p_city text, p_device text, p_browser text, p_os text, p_session text,
  p_vid text default null
) returns bigint
language plpgsql security definer set search_path = public, private, extensions as $$
declare
  today date := (now() at time zone 'Africa/Lagos')::date;   -- the site's day, not UTC's
  s bytea;
  who bytea;
  new_id bigint;
begin
  if p_path is null or left(p_path, 1) <> '/' then return null; end if;
  insert into private.salts (day) values (today) on conflict do nothing;
  select salt into s from private.salts where day = today;
  delete from private.salts where day < today - 1;      -- yesterday's salt is gone: ids can't be linked across days
  who := case
    when p_vid ~ '^[A-Za-z0-9-]{8,64}$' then convert_to('v|' || p_vid, 'UTF8')
    else convert_to(coalesce(p_ip, '') || '|' || coalesce(p_ua, ''), 'UTF8')
  end;
  insert into public.page_views (visitor, session, path, referrer, source, country, region, city, device, browser, os)
  values (
    encode(extensions.digest(who || s, 'sha256'), 'hex'),
    left(p_session, 40), left(p_path, 200), left(p_referrer, 400), left(lower(p_source), 80),
    upper(left(p_country, 2)), left(p_region, 10), left(p_city, 80), left(p_device, 20), left(p_browser, 30), left(p_os, 20)
  )
  returning id into new_id;
  return new_id;
end $$;

create or replace function public.track_leave(p_id bigint, p_seconds integer) returns void
language sql security definer set search_path = public as $$
  update public.page_views
     set duration = greatest(coalesce(duration, 0), least(greatest(p_seconds, 0), 1800))
   where id = p_id and created_at > now() - interval '3 hours';
$$;

revoke all on function public.track_view(text,text,text,text,text,text,text,text,text,text,text,text,text) from public;
revoke all on function public.track_leave(bigint, integer) from public;
grant execute on function public.track_view(text,text,text,text,text,text,text,text,text,text,text,text,text) to anon, authenticated;
grant execute on function public.track_leave(bigint, integer) to anon, authenticated;

-- Everything the dashboard shows, in one call (admins only).
create or replace function public.analytics_summary(p_days integer default 30, p_tz text default 'UTC')
returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare
  since timestamptz := date_trunc('day', now() at time zone p_tz) at time zone p_tz - make_interval(days => greatest(p_days, 1) - 1);
  prev  timestamptz := since - make_interval(days => greatest(p_days, 1));
  result jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed'; end if;

  with v as (select * from public.page_views where created_at >= since),
       pv as (select * from public.page_views where created_at >= prev and created_at < since),
       sess as (select session, count(*) n from v where session is not null group by session)
  select jsonb_build_object(
    'since', since,
    'visitors',  (select count(distinct visitor || (created_at at time zone p_tz)::date) from v),
    'views',     (select count(*) from v),
    'sessions',  (select count(*) from sess),
    'bounce',    (select round(100.0 * count(*) filter (where n = 1) / nullif(count(*), 0)) from sess),
    'avg_time',  (select round(avg(duration)) from v where duration > 0),
    'prev_visitors', (select count(distinct visitor || (created_at at time zone p_tz)::date) from pv),
    'prev_views',    (select count(*) from pv),
    'live',      (select count(distinct visitor) from public.page_views where created_at > now() - interval '5 minutes'),
    'daily', (
      select coalesce(jsonb_agg(jsonb_build_object('day', d::date, 'visitors', coalesce(x.visitors, 0), 'views', coalesce(x.views, 0)) order by d), '[]')
      from generate_series((since at time zone p_tz)::date, (now() at time zone p_tz)::date, interval '1 day') d
      left join (
        select (created_at at time zone p_tz)::date as day, count(distinct visitor) as visitors, count(*) as views
        from v group by 1
      ) x on x.day = d::date
    ),
    'countries', (select coalesce(jsonb_agg(t), '[]') from (
        select coalesce(country, '??') country, count(distinct visitor) visitors, count(*) views
        from v group by 1 order by 2 desc, 3 desc limit 25) t),
    'cities', (select coalesce(jsonb_agg(t), '[]') from (
        select city, country, count(distinct visitor) visitors
        from v where city is not null group by 1, 2 order by 3 desc limit 15) t),
    'pages', (select coalesce(jsonb_agg(t), '[]') from (
        select path, count(*) views, count(distinct visitor) visitors, round(avg(duration) filter (where duration > 0)) avg_time
        from v group by 1 order by 2 desc limit 20) t),
    'sources', (select coalesce(jsonb_agg(t), '[]') from (
        select coalesce(source, 'Direct / unknown') source, count(distinct visitor) visitors
        from v group by 1 order by 2 desc limit 15) t),
    'devices', (select coalesce(jsonb_agg(t), '[]') from (
        select coalesce(device, 'Other') label, count(distinct visitor) visitors from v group by 1 order by 2 desc) t),
    'browsers', (select coalesce(jsonb_agg(t), '[]') from (
        select coalesce(browser, 'Other') label, count(distinct visitor) visitors from v group by 1 order by 2 desc limit 8) t),
    'systems', (select coalesce(jsonb_agg(t), '[]') from (
        select coalesce(os, 'Other') label, count(distinct visitor) visitors from v group by 1 order by 2 desc limit 8) t),
    -- one row per person per day: where they arrived, what they read, how long they stayed
    'recent', (select coalesce(jsonb_agg(t order by t.created_at desc), '[]') from (
        select max(created_at) created_at,
               (array_agg(path order by created_at))[1] path,
               count(*) views,
               coalesce(jsonb_agg(distinct path), '[]') pages,
               (array_agg(country order by created_at))[1] country,
               (array_agg(city order by created_at))[1] city,
               (array_agg(device order by created_at))[1] device,
               (array_agg(browser order by created_at))[1] browser,
               (array_agg(os order by created_at))[1] os,
               (array_agg(source order by created_at) filter (where source is not null))[1] source,
               nullif(sum(coalesce(duration, 0)), 0) duration
        from public.page_views
        where created_at > now() - interval '7 days'
        group by visitor, (created_at at time zone p_tz)::date
        order by max(created_at) desc
        limit 30) t)
  ) into result;
  return result;
end $$;
revoke all on function public.analytics_summary(integer, text) from public, anon;
grant execute on function public.analytics_summary(integer, text) to authenticated;

-- ─────────────────────────── Table permissions ───────────────────────────
-- New Supabase projects no longer expose new tables automatically. Row-level security
-- above still decides which rows each role may see or change.
grant usage on schema public to anon, authenticated;
grant select on public.projects, public.settings to anon, authenticated;
grant insert, update, delete on public.projects, public.settings to authenticated;
grant select, delete on public.page_views to authenticated;

-- ───────────────────────────────── Admin access ─────────────────────────────────
-- Put the email you'll log in with here (lowercase), then run this line:
-- insert into public.admins (email) values ('you@example.com') on conflict do nothing;
