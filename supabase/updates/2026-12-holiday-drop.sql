-- Holiday Drop v12.25: Golden Ticket entries and the drop's analytics events.
-- Lives in the oau-app Supabase project (cyduoaukbwcrvoldfsrt), in its own "holiday" schema, so it
-- never touches the app's tables. The schema isn't exposed to the web: visitors only reach it through
-- the holiday_* functions below. Already applied; this file is the record.
-- To retire the drop: run the drop statements at the bottom.

create schema if not exists holiday;
revoke all on schema holiday from public, anon, authenticated;

create table if not exists holiday.entries (
  id bigint generated always as identity primary key,
  seq integer not null unique,
  serial_number text not null unique,
  name text not null check (char_length(name) between 1 and 80),
  email text not null unique check (email = lower(email) and email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  app_title text not null check (char_length(app_title) between 1 and 40),
  app_idea text not null check (char_length(app_idea) between 1 and 280),
  preferred_track text not null check (preferred_track in ('gold', 'silver', 'emerald')),
  snowflakes_found integer not null default 0 check (snowflakes_found between 0 and 3),
  has_wildcard_boost boolean not null default false,
  claim_token uuid not null default gen_random_uuid(),
  ip_hash text,
  created_at timestamptz not null default now()
);
alter table holiday.entries enable row level security;

create table if not exists holiday.events (
  id bigint generated always as identity primary key,
  name text not null,
  props jsonb not null default '{}',
  created_at timestamptz not null default now()
);
alter table holiday.events enable row level security;

-- the owner's key for reading the entries, stored only as a SHA-256 hash
create table if not exists holiday.settings (key text primary key, value text not null);
alter table holiday.settings enable row level security;
insert into holiday.settings values ('admin_key_sha256', '<sha-256 of your key: set when it was applied>') on conflict (key) do update set value = excluded.value;

-- Entries close Tue 5 Jan 2027, 11:59 PM in Lagos (WAT, UTC+1).
create or replace function public.holiday_deadline() returns timestamptz
language sql immutable as $$ select timestamptz '2027-01-05 23:59:59+01' $$;

/**
 * Mint a ticket. One per email: a second try with the same email and name gets the same
 * ticket back; with another name it only learns the email is taken (no one else's details).
 * Serials are handed out under a lock, so two entries at the same moment never share one.
 */
create or replace function public.holiday_mint(
  p_name text, p_email text, p_title text, p_idea text, p_track text, p_flakes integer, p_ip_hash text
) returns jsonb
language plpgsql security definer set search_path = public, holiday as $$
declare
  e holiday.entries;
  n integer;
  em text := lower(trim(p_email));
  flakes integer := greatest(0, least(3, coalesce(p_flakes, 0)));
begin
  if now() > public.holiday_deadline() then return jsonb_build_object('status', 'closed'); end if;
  perform pg_advisory_xact_lock(hashtext('holiday_entries'));

  select * into e from holiday.entries where email = em;
  if found then
    if lower(trim(e.name)) <> lower(trim(p_name)) then
      return jsonb_build_object('status', 'taken');
    end if;
    return jsonb_build_object('status', 'existing', 'serial', e.serial_number, 'name', e.name, 'appTitle', e.app_title,
      'track', e.preferred_track, 'wildcard', e.has_wildcard_boost, 'token', e.claim_token);
  end if;

  -- a few entries an hour from one address is plenty
  if p_ip_hash is not null and (select count(*) from holiday.entries where ip_hash = p_ip_hash and created_at > now() - interval '1 hour') >= 5 then
    return jsonb_build_object('status', 'slow');
  end if;

  select coalesce(max(seq), 0) + 1 into n from holiday.entries;
  insert into holiday.entries (seq, serial_number, name, email, app_title, app_idea, preferred_track, snowflakes_found, has_wildcard_boost, ip_hash)
  values (n, 'XMAS-' || lpad(n::text, 3, '0'), trim(p_name), em, trim(p_title), trim(p_idea), p_track, flakes, flakes >= 3, p_ip_hash)
  returning * into e;
  return jsonb_build_object('status', 'minted', 'serial', e.serial_number, 'name', e.name, 'appTitle', e.app_title,
    'track', e.preferred_track, 'wildcard', e.has_wildcard_boost, 'token', e.claim_token);
end $$;

-- Found the last snowflake after entering: the ticket gets its 2x Wildcard stamp.
create or replace function public.holiday_boost(p_serial text, p_token uuid, p_flakes integer) returns boolean
language plpgsql security definer set search_path = public, holiday as $$
declare
  flakes integer := greatest(0, least(3, coalesce(p_flakes, 0)));
begin
  update holiday.entries
     set snowflakes_found = greatest(snowflakes_found, flakes),
         has_wildcard_boost = has_wildcard_boost or flakes >= 3
   where serial_number = p_serial and claim_token = p_token;
  return found;
end $$;

create or replace function public.holiday_track(p_name text, p_props jsonb default '{}') returns void
language plpgsql security definer set search_path = public, holiday as $$
begin
  if p_name not in ('holiday_modal_opened', 'craft_pack_downloaded', 'snow_snippet_copied', 'snowflake_found',
                    'ticket_minted', 'ticket_png_downloaded', 'ticket_shared') then
    return;
  end if;
  insert into holiday.events (name, props) values (p_name, coalesce(p_props, '{}'::jsonb) - 'email' - 'name');
end $$;

-- For /admin/holiday: every entry (for the CSV and the draw) and the event counts. Needs the owner's key.
create or replace function public.holiday_admin(p_key text) returns jsonb
language plpgsql stable security definer set search_path = public, holiday as $$
begin
  if p_key is null or encode(sha256(convert_to(p_key, 'UTF8')), 'hex') is distinct from
     (select value from holiday.settings where key = 'admin_key_sha256') then
    perform pg_sleep(0.5);
    raise exception 'Wrong key';
  end if;
  return jsonb_build_object(
    'entries', coalesce((select jsonb_agg(jsonb_build_object(
        'serial_number', serial_number, 'name', name, 'email', email, 'app_title', app_title, 'app_idea', app_idea,
        'preferred_track', preferred_track, 'snowflakes_found', snowflakes_found, 'has_wildcard_boost', has_wildcard_boost,
        'created_at', created_at) order by seq) from holiday.entries), '[]'::jsonb),
    'events', coalesce((select jsonb_object_agg(name, c) from (select name, count(*) c from holiday.events group by name) t), '{}'::jsonb)
  );
end $$;

revoke all on function public.holiday_deadline() from public;
grant execute on function public.holiday_deadline() to anon, authenticated;
revoke all on function public.holiday_mint(text, text, text, text, text, integer, text) from public;
revoke all on function public.holiday_boost(text, uuid, integer) from public;
revoke all on function public.holiday_track(text, jsonb) from public;
revoke all on function public.holiday_admin(text) from public;
grant execute on function public.holiday_mint(text, text, text, text, text, integer, text) to anon, authenticated;
grant execute on function public.holiday_boost(text, uuid, integer) to anon, authenticated;
grant execute on function public.holiday_track(text, jsonb) to anon, authenticated;
grant execute on function public.holiday_admin(text) to anon, authenticated;

-- Simpler giveaway (Dec 25): the form only asks name, email and idea, and the gift-page visit is counted.
alter table holiday.entries alter column app_title drop not null;
alter table holiday.entries drop constraint if exists entries_app_title_check;
alter table holiday.entries add constraint entries_app_title_check check (app_title is null or char_length(app_title) between 1 and 40);
create or replace function public.holiday_track(p_name text, p_props jsonb default '{}') returns void
language plpgsql security definer set search_path = public, holiday as $$
begin
  if p_name not in ('holiday_modal_opened', 'gift_opened', 'ticket_minted', 'ticket_png_downloaded', 'ticket_shared',
                    'craft_pack_downloaded', 'snow_snippet_copied', 'snowflake_found') then
    return;
  end if;
  insert into holiday.events (name, props) values (p_name, coalesce(p_props, '{}'::jsonb) - 'email' - 'name');
end $$;

-- Draw moved to Sun 27 Dec 2026: entries close Sat 26 Dec, 11:59 PM in Lagos.
create or replace function public.holiday_deadline() returns timestamptz
language sql immutable as $$ select timestamptz '2026-12-26 23:59:59+01' $$;

-- Retiring the drop (once the draw is done and the CSV is saved):
-- drop function public.holiday_mint(text, text, text, text, text, integer, text);
-- drop function public.holiday_boost(text, uuid, integer);
-- drop function public.holiday_track(text, jsonb);
-- drop function public.holiday_admin(text);
-- drop function public.holiday_deadline();
-- drop schema holiday cascade;
