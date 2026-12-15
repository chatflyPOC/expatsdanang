-- ============================================================
-- Paid submissions — businesses list themselves ($5) or publish a
-- sponsored guide ($10), each for 12 months.
--
-- A submission is an order, not content: the business fills in a form, pays
-- by bank transfer, and an admin publishes it. Only on publish does the
-- payload become a `businesses` or `guides` row, so nothing a stranger types
-- reaches a public page without an admin pressing the button.
--
-- No tax is added and no VAT invoice is issued; the price is the amount paid.
-- ============================================================

create table if not exists submissions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Short code the payer types into the bank transfer, e.g. EDN7K3Q9X.
  -- The order page is addressed by `id` (unguessable), never by this code.
  code text not null unique,
  kind text not null check (kind in ('listing', 'guide')),
  status text not null default 'pending_payment' check (status in (
    'pending_payment', -- order placed, money not seen yet
    'paid',            -- admin confirmed the transfer; waiting for review
    'published',       -- live on the site
    'rejected',        -- reviewed and declined (refund owed if it was paid)
    'cancelled'        -- never paid, or withdrawn
  )),

  -- What was charged, frozen at order time so a later price change never
  -- rewrites an existing order.
  price_usd numeric(10, 2) not null,
  amount_vnd integer not null,
  duration_months int not null default 12,

  payment_method text,
  payment_ref text,
  paid_at timestamptz,

  -- Private contact for this order. Never shown publicly.
  contact_name text not null,
  contact_email text not null,
  contact_phone text,

  -- The validated form. For guides it also carries the server-rendered
  -- `content_html`, so the admin previews exactly what would be published.
  payload jsonb not null,

  -- Set on publish
  business_id uuid references businesses(id) on delete set null,
  guide_id uuid references guides(id) on delete set null,
  public_path text,
  published_at timestamptz,
  expires_at timestamptz,

  -- Reason shown to the business when an order is rejected
  decision_note text,
  admin_notes text
);

create index if not exists submissions_status_idx on submissions (status, created_at desc);

create or replace function submissions_touch_updated_at() returns trigger
  language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists submissions_touch_updated_at on submissions;
create trigger submissions_touch_updated_at
  before update on submissions
  for each row execute function submissions_touch_updated_at();

-- Orders are created through /api/advertise/submissions with the service
-- role, and read back by id on the order page the same way. The browser never
-- touches this table directly, so the only policy is the admin's.
alter table submissions enable row level security;

drop policy if exists "admin all submissions" on submissions;
create policy "admin all submissions" on submissions for all
  using (is_admin()) with check (is_admin());

-- ============================================================
-- Where a published row came from
-- ============================================================

-- 'editorial' rows were researched by the team; 'owner' rows were submitted
-- and paid for by the business. The detail page says so, because a paid
-- listing must never read as one we checked.
alter table businesses
  add column if not exists listing_source text not null default 'editorial'
    check (listing_source in ('editorial', 'owner')),
  add column if not exists listing_expires_at timestamptz;

alter table guides
  add column if not exists sponsored boolean not null default false,
  add column if not exists sponsor_name text,
  add column if not exists sponsor_url text,
  add column if not exists sponsored_until timestamptz;

-- ============================================================
-- Guides write access: admin only
--
-- 002_guides_table.sql in this repo grants full access to
-- `auth.role() = 'authenticated'`, which would let partner logins edit every
-- guide. Production never ran that policy: when this migration was applied
-- (2026-12-15) the live database already had "Admin full access on guides"
-- (a profiles.role = 'admin' check) and no admin_guides_all. This statement
-- therefore changed nothing in production; it exists so a database rebuilt
-- from these files ends up admin-only too. The policy is equivalent to the
-- dashboard-made one, so the two overlap harmlessly.
-- ============================================================

drop policy if exists "admin_guides_all" on guides;
create policy "admin_guides_all" on guides for all
  using (is_admin()) with check (is_admin());
