-- ============================================================
-- Listing drafts — the team starts a directory listing for a business and
-- sends it a link to finish it.
--
-- The admin pastes what we already know (name, category, a description, the
-- website) and gets a link: /advertise/listing?draft=<token>. The business
-- opens it, finds the listing form filled in, checks every detail, adds its
-- photos, address and contact details, and pays the normal price. The order
-- it sends is an ordinary row in `submissions`; this table only remembers
-- which draft it came from.
--
-- A draft is never public content. Nothing here reaches a directory page:
-- only the business's own submission does, after payment and an admin's
-- review, exactly as for a listing typed from scratch.
-- ============================================================

create table if not exists listing_drafts (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- The secret in the link. Random, letters and digits only, so it survives
  -- being pasted into Zalo, WhatsApp or an email.
  token text not null unique check (token ~ '^[A-Za-z0-9]{12,32}$'),

  -- Shown in the admin list; the same value as data->>'name' when it was saved.
  business_name text not null check (char_length(business_name) between 1 and 100),

  -- The prefilled listing fields, in the shape of the listing form's `data`
  -- (name, category, district, short_description, description, address,
  -- maps_url, hours, phone, zalo, website, facebook, email, english_level,
  -- price_level). Photos are never part of a draft: the business supplies its
  -- own.
  data jsonb not null default '{}'::jsonb,

  -- Private: who we spoke to, where we found them. Never shown to the business.
  note text,

  -- 'active' links work; 'archived' ones open an empty form instead.
  status text not null default 'active' check (status in ('active', 'archived')),

  -- Set by the page's script the first time the link is opened in a browser,
  -- so the link previews Zalo and WhatsApp fetch do not count as opens.
  opened_at timestamptz,

  -- The order the business sent from this draft.
  submission_id uuid references submissions(id) on delete set null,
  submitted_at timestamptz
);

create index if not exists listing_drafts_created_idx on listing_drafts (created_at desc);

create or replace function listing_drafts_touch_updated_at() returns trigger
  language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists listing_drafts_touch_updated_at on listing_drafts;
create trigger listing_drafts_touch_updated_at
  before update on listing_drafts
  for each row execute function listing_drafts_touch_updated_at();

-- The admin reads and writes drafts from the browser. The public side never
-- touches the table directly: the listing page reads one draft by its token
-- with the service role, and the opened/submitted marks go through API routes
-- that use the service role too.
alter table listing_drafts enable row level security;

drop policy if exists "admin all listing drafts" on listing_drafts;
create policy "admin all listing drafts" on listing_drafts for all
  using (is_admin()) with check (is_admin());
