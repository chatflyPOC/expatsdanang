-- ============================================================
-- Videos — TikTok videos by expats in Da Nang, each with our own summary
--
-- The video belongs to its creator and plays through TikTok's official
-- Embed Player (https://www.tiktok.com/player/v1/{tiktok_id}). What this
-- table holds is ours: the title, hashtags and bullet summary written for the
-- page, an optional note adding our own context, and where the video belongs
-- on the site (a topic, the guides it supports, a directory listing it names).
--
-- Search engines cannot read inside the TikTok iframe, so the summary is the
-- part that carries SEO weight, and it is rendered as plain HTML on our pages.
-- ============================================================

create table if not exists videos (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),

  -- Anchor on /videos (/videos#slug) now, and the URL segment of the
  -- per-video pages planned for phase 2.
  slug text not null unique,

  -- The source video. `tiktok_id` is the number at the end of the post URL
  -- and is what the Embed Player is addressed by.
  tiktok_url text not null,
  tiktok_id text not null unique check (tiktok_id ~ '^[0-9]{6,25}$'),
  creator_handle text not null,
  creator_name text,
  duration_seconds int check (duration_seconds is null or duration_seconds > 0),
  posted_at date,

  -- Our summary
  title text not null,
  hashtags text[] not null default '{}',
  bullets text[] not null default '{}',
  our_note text,

  -- Placement. `category` uses the same topics as the guides.
  category text not null check (category in (
    'Banking', 'Visas', 'Housing', 'Transport', 'Lifestyle', 'Health'
  )),
  guide_slugs text[] not null default '{}',
  business_id uuid references businesses(id) on delete set null,

  -- Optional poster frame for the click-to-play facade. Must be one we host:
  -- TikTok's own cover URLs are signed and expire within hours.
  thumbnail_url text,

  status text not null default 'draft' check (status in ('draft', 'published', 'hidden')),
  featured boolean not null default false,
  sort_order int not null default 0,

  -- Admin-only (never selected by the public pages)
  admin_notes text
);

create index if not exists videos_status_idx on videos (status, featured desc, sort_order, created_at desc);
create index if not exists videos_guide_slugs_idx on videos using gin (guide_slugs);

create or replace function videos_touch_updated_at() returns trigger
  language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

drop trigger if exists videos_touch_updated_at on videos;
create trigger videos_touch_updated_at
  before update on videos
  for each row execute function videos_touch_updated_at();

-- ============================================================
-- RLS — same shape as the directory: anyone may read published rows, only
-- the admin writes. The admin tab writes from the browser, so the admin
-- policy is what actually guards every change.
-- ============================================================

alter table videos enable row level security;

drop policy if exists "public videos" on videos;
create policy "public videos" on videos for select
  using (status = 'published');

drop policy if exists "admin all videos" on videos;
create policy "admin all videos" on videos for all
  using (is_admin()) with check (is_admin());
