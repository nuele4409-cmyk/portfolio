-- One person = one visitor per day.
--
-- Before: a visitor was hash(IP + browser + salt of the UTC day). A phone switching between
-- Wi-Fi and mobile data got a new IP, so the same person showed up two or three times a day;
-- the day also flipped at 1am Nigeria time (midnight UTC), splitting late-night visits in two.
--
-- After: the browser keeps a random id (localStorage, never shown or stored raw), and the
-- visitor is hash(that id + salt of the Nigeria day). Same browser, same day = same visitor,
-- whatever the network. The salt is deleted after a day, so visitors still can't be linked
-- across days. If storage is blocked, it falls back to IP + browser as before.
--
-- "Latest visits" becomes "Latest visitors": one row per person per day, with the pages
-- they viewed, instead of one row per page.
--
-- Run once in Supabase → SQL editor. Safe to re-run. Past rows keep their old ids.
begin;

-- the old 12-argument version would make calls ambiguous: replace it
drop function if exists public.track_view(text,text,text,text,text,text,text,text,text,text,text,text);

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

revoke all on function public.track_view(text,text,text,text,text,text,text,text,text,text,text,text,text) from public;
grant execute on function public.track_view(text,text,text,text,text,text,text,text,text,text,text,text,text) to anon, authenticated;

create index if not exists page_views_visitor on public.page_views (visitor, created_at);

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

commit;
