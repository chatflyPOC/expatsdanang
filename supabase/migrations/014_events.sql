-- ============================================================
-- Events — what's on in Da Nang for foreigners
--
-- Three ways an event gets here:
--   1. A host pays per date. The order is a `submissions` row (kind 'event');
--      publishing it creates the event, as with a paid listing.
--   2. A host with a year pass posts from its private link. The event is
--      created straight away as 'pending' and waits for an admin.
--   3. The team adds one itself ('editorial'), with the source it came from.
--
-- Every date counts as one use: an event on four Tuesdays is one page and
-- four uses. All times are stored as instants; pages show Vietnam time.
-- ============================================================

-- Two more things a business can order.
alter table submissions drop constraint if exists submissions_kind_check;
alter table submissions add constraint submissions_kind_check
  check (kind in ('listing', 'guide', 'event', 'event_pass'));

-- ============================================================
-- Year passes
-- ============================================================

create table if not exists event_passes (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- The secret in the host's link: whoever holds it can post events.
  token text not null unique check (token ~ '^[A-Za-z0-9]{24,40}$'),

  -- Unique, so confirming one payment twice cannot create two passes.
  submission_id uuid unique references submissions(id) on delete set null,

  host_name text not null check (char_length(host_name) between 1 and 100),

  -- Private: where review results are emailed. Never shown publicly.
  contact_name text not null,
  contact_email text not null,
  contact_phone text,

  total_uses int not null default 50 check (total_uses > 0),
  used_uses int not null default 0,
  expires_at timestamptz not null,
  status text not null default 'active' check (status in ('active', 'blocked')),
  admin_notes text,

  constraint event_passes_uses_check check (used_uses between 0 and total_uses)
);

-- ============================================================
-- Events and their dates
-- ============================================================

create table if not exists events (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  slug text not null unique,
  title text not null check (char_length(title) between 3 and 60),
  category text not null check (category in (
    'social', 'music', 'food', 'sport', 'arts', 'wellness', 'business', 'family'
  )),
  description text not null,

  venue text not null,
  district text not null,
  district_label text not null,
  maps_url text not null,

  -- 0 is free entry.
  price_vnd int not null default 0 check (price_vnd >= 0),
  price_note text,
  languages text[] not null default '{}',
  solo_friendly boolean not null default false,

  host_name text not null,
  -- WhatsApp, Zalo or a booking page. Null only for editorial events.
  contact_url text,
  poster_url text,

  -- 'host' events were paid for and say so; 'editorial' ones were added by
  -- the team and link to where the information came from.
  source text not null default 'host' check (source in ('host', 'editorial')),
  source_url text,
  constraint events_editorial_source_check check (source <> 'editorial' or source_url is not null),

  status text not null default 'pending' check (status in ('pending', 'published', 'hidden', 'rejected')),
  published_at timestamptz,
  decision_note text,

  submission_id uuid unique references submissions(id) on delete set null,
  pass_id uuid references event_passes(id) on delete set null,

  -- An edit a host made to a published event: { event, dates }. The published
  -- version stays up until an admin approves it.
  pending_changes jsonb,
  admin_notes text
);

create index if not exists events_status_idx on events (status, created_at desc);
create index if not exists events_pass_idx on events (pass_id) where pass_id is not null;

create table if not exists event_dates (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references events(id) on delete cascade,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  status text not null default 'scheduled' check (status in ('scheduled', 'cancelled')),
  sold_out boolean not null default false,
  check (ends_at > starts_at),
  -- Deferred, so an edit may swap or shift dates within one transaction.
  constraint event_dates_once unique (event_id, starts_at) deferrable initially deferred
);

create index if not exists event_dates_ends_idx on event_dates (ends_at);

create or replace function events_touch_updated_at() returns trigger
  language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists events_touch_updated_at on events;
create trigger events_touch_updated_at
  before update on events
  for each row execute function events_touch_updated_at();

drop trigger if exists event_passes_touch_updated_at on event_passes;
create trigger event_passes_touch_updated_at
  before update on event_passes
  for each row execute function events_touch_updated_at();

-- ============================================================
-- Functions: each does several writes that must land together
-- ============================================================

-- One event with its dates. Returns the new id.
create or replace function insert_event(p_event jsonb, p_dates jsonb) returns uuid
  language plpgsql set search_path = public as $$
declare
  v_id uuid;
begin
  if coalesce(jsonb_array_length(p_dates), 0) = 0 then
    raise exception 'An event needs at least one date';
  end if;

  insert into events (
    slug, title, category, description, venue, district, district_label, maps_url,
    price_vnd, price_note, languages, solo_friendly, host_name, contact_url, poster_url,
    source, source_url, status, published_at, submission_id, pass_id
  ) values (
    p_event->>'slug', p_event->>'title', p_event->>'category', p_event->>'description',
    p_event->>'venue', p_event->>'district', p_event->>'district_label', p_event->>'maps_url',
    coalesce((p_event->>'price_vnd')::int, 0), p_event->>'price_note',
    coalesce(array(select jsonb_array_elements_text(p_event->'languages')), '{}'),
    coalesce((p_event->>'solo_friendly')::boolean, false),
    p_event->>'host_name', p_event->>'contact_url', p_event->>'poster_url',
    coalesce(p_event->>'source', 'host'), p_event->>'source_url',
    coalesce(p_event->>'status', 'pending'),
    case when p_event->>'status' = 'published' then now() end,
    (p_event->>'submission_id')::uuid, (p_event->>'pass_id')::uuid
  ) returning id into v_id;

  insert into event_dates (event_id, starts_at, ends_at)
  select v_id, (d->>'starts_at')::timestamptz, (d->>'ends_at')::timestamptz
  from jsonb_array_elements(p_dates) d;

  return v_id;
end $$;

-- Replaces what a host or admin can edit. Dates carrying an id are moved,
-- others are added; with p_prune, dates left out are removed (admin only).
create or replace function update_event(p_id uuid, p_event jsonb, p_dates jsonb, p_prune boolean default false)
  returns void language plpgsql set search_path = public as $$
begin
  update events set
    title = p_event->>'title',
    category = p_event->>'category',
    description = p_event->>'description',
    venue = p_event->>'venue',
    district = p_event->>'district',
    district_label = p_event->>'district_label',
    maps_url = p_event->>'maps_url',
    price_vnd = coalesce((p_event->>'price_vnd')::int, 0),
    price_note = p_event->>'price_note',
    languages = coalesce(array(select jsonb_array_elements_text(p_event->'languages')), '{}'),
    solo_friendly = coalesce((p_event->>'solo_friendly')::boolean, false),
    host_name = p_event->>'host_name',
    contact_url = p_event->>'contact_url',
    poster_url = p_event->>'poster_url',
    source_url = case when source = 'editorial' then p_event->>'source_url' else source_url end
  where id = p_id;
  if not found then
    raise exception 'Event not found';
  end if;

  if p_prune then
    delete from event_dates e
    where e.event_id = p_id
      and not exists (
        select 1 from jsonb_array_elements(p_dates) d where (d->>'id')::uuid = e.id
      );
  end if;

  update event_dates e
  set starts_at = (d->>'starts_at')::timestamptz, ends_at = (d->>'ends_at')::timestamptz
  from jsonb_array_elements(p_dates) d
  where e.event_id = p_id and e.id = (d->>'id')::uuid;

  insert into event_dates (event_id, starts_at, ends_at)
  select p_id, (d->>'starts_at')::timestamptz, (d->>'ends_at')::timestamptz
  from jsonb_array_elements(p_dates) d
  where d->>'id' is null;
end $$;

-- Posts an event from a year pass and takes one use per date, or takes
-- nothing. The row lock makes two posts at once queue up, so the last use can
-- only be spent once.
create or replace function create_pass_event(p_token text, p_event jsonb, p_dates jsonb) returns jsonb
  language plpgsql set search_path = public as $$
declare
  v_pass event_passes%rowtype;
  v_need int := coalesce(jsonb_array_length(p_dates), 0);
  v_left int;
  v_id uuid;
begin
  select * into v_pass from event_passes where token = p_token for update;
  if not found then
    return jsonb_build_object('ok', false, 'reason', 'not_found');
  end if;
  v_left := v_pass.total_uses - v_pass.used_uses;
  if v_pass.status <> 'active' then
    return jsonb_build_object('ok', false, 'reason', 'blocked');
  end if;
  if v_pass.expires_at <= now() then
    return jsonb_build_object('ok', false, 'reason', 'expired');
  end if;
  if v_need > v_left then
    return jsonb_build_object('ok', false, 'reason', 'not_enough', 'left', v_left);
  end if;

  v_id := insert_event(
    p_event || jsonb_build_object('source', 'host', 'status', 'pending', 'pass_id', v_pass.id, 'submission_id', null),
    p_dates
  );
  update event_passes set used_uses = used_uses + v_need where id = v_pass.id;
  return jsonb_build_object('ok', true, 'event_id', v_id, 'left', v_left - v_need);
end $$;

-- Declines a waiting event and gives a pass its uses back. Returns false if
-- the event was no longer waiting, so a double click refunds once.
create or replace function reject_event(p_id uuid, p_note text) returns boolean
  language plpgsql set search_path = public as $$
declare
  v_pass uuid;
begin
  update events set status = 'rejected', decision_note = p_note, pending_changes = null
  where id = p_id and status = 'pending'
  returning pass_id into v_pass;
  if not found then
    return false;
  end if;
  if v_pass is not null then
    update event_passes
    set used_uses = greatest(0, used_uses - (select count(*) from event_dates where event_id = p_id)::int)
    where id = v_pass;
  end if;
  return true;
end $$;

-- Functions are callable through the REST API by default. These are for the
-- server only.
revoke execute on function insert_event(jsonb, jsonb) from public, anon, authenticated;
revoke execute on function update_event(uuid, jsonb, jsonb, boolean) from public, anon, authenticated;
revoke execute on function create_pass_event(text, jsonb, jsonb) from public, anon, authenticated;
revoke execute on function reject_event(uuid, text) from public, anon, authenticated;
grant execute on function insert_event(jsonb, jsonb) to service_role;
grant execute on function update_event(uuid, jsonb, jsonb, boolean) to service_role;
grant execute on function create_pass_event(text, jsonb, jsonb) to service_role;
grant execute on function reject_event(uuid, text) to service_role;

-- ============================================================
-- RLS — no public policy on purpose. Events carry their order id, their pass
-- and unreviewed edits, so public pages read them on the server with an
-- explicit column list. Only the admin's browser reads these tables directly.
-- ============================================================

alter table events enable row level security;
alter table event_dates enable row level security;
alter table event_passes enable row level security;

drop policy if exists "admin all events" on events;
create policy "admin all events" on events for all using (is_admin()) with check (is_admin());
drop policy if exists "admin all event dates" on event_dates;
create policy "admin all event dates" on event_dates for all using (is_admin()) with check (is_admin());
drop policy if exists "admin all event passes" on event_passes;
create policy "admin all event passes" on event_passes for all using (is_admin()) with check (is_admin());
