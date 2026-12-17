import type { GuideCategory } from './guides'

/**
 * TikTok videos by expats in Da Nang, each with our own written summary.
 *
 * This module is safe to import from client components (the admin tab and the
 * /stories filter use it). Database reads live in lib/videos-server.ts.
 */

export type VideoStatus = 'draft' | 'published' | 'hidden'

/** Videos use the same topics as the guides, so a video can sit inside one. */
export type VideoCategory = GuideCategory

export const VIDEO_CATEGORIES: VideoCategory[] = [
  'Health', 'Housing', 'Visas', 'Transport', 'Banking', 'Lifestyle',
]

export interface Video {
  id: string
  created_at: string
  updated_at: string
  slug: string
  tiktok_url: string
  tiktok_id: string
  creator_handle: string
  creator_name: string | null
  duration_seconds: number | null
  posted_at: string | null
  title: string
  hashtags: string[]
  bullets: string[]
  our_note: string | null
  category: VideoCategory
  guide_slugs: string[]
  business_id: string | null
  thumbnail_url: string | null
  status: VideoStatus
  featured: boolean
  sort_order: number
}

/** A directory listing the video mentions, resolved to a link. */
export interface VideoPlace {
  name: string
  href: string
}

export type PublicVideo = Video & { place: VideoPlace | null }

/** Everything except `admin_notes`. */
export const VIDEO_PUBLIC_COLUMNS = [
  'id', 'created_at', 'updated_at', 'slug',
  'tiktok_url', 'tiktok_id', 'creator_handle', 'creator_name', 'duration_seconds', 'posted_at',
  'title', 'hashtags', 'bullets', 'our_note',
  'category', 'guide_slugs', 'business_id', 'thumbnail_url',
  'status', 'featured', 'sort_order',
].join(', ')

export interface ParsedTikTokUrl {
  id: string
  handle: string | null
  /** Canonical post URL, without tracking parameters. */
  url: string
}

/**
 * Reads the post ID and creator handle out of a TikTok link.
 *
 * Accepts the desktop and mobile web URLs for videos and photo posts
 * (tiktok.com/@handle/video/123…, /photo/123…). Short share links
 * (vt.tiktok.com/…) redirect to one of those and cannot be read without
 * following the redirect, so they return null and the admin pastes the
 * full URL instead.
 */
export function parseTikTokUrl(input: string): ParsedTikTokUrl | null {
  let url: URL
  try {
    url = new URL(input.trim())
  } catch {
    return null
  }
  if (!/(^|\.)tiktok\.com$/i.test(url.hostname)) return null

  const match = url.pathname.match(/^\/@([^/]+)\/(video|photo)\/(\d{6,25})/)
  if (match) {
    const [, handle, kind, id] = match
    return { id, handle, url: `https://www.tiktok.com/@${handle}/${kind}/${id}` }
  }

  // Embed or player URLs carry the ID but not the handle.
  const bare = url.pathname.match(/\/(?:embed(?:\/v2)?|player\/v1)\/(\d{6,25})/)
  if (bare) {
    return { id: bare[1], handle: null, url: `https://www.tiktok.com/video/${bare[1]}` }
  }
  return null
}

/**
 * TikTok's Embed Player for one post.
 *
 * `rel=0` keeps the end-screen suggestions to the same creator rather than
 * random videos, and the caption and music strip are off because the page
 * shows our own summary next to the player.
 */
export function tiktokPlayerUrl(id: string): string {
  const params = new URLSearchParams({
    autoplay: '1',
    rel: '0',
    description: '0',
    music_info: '0',
  })
  return `https://www.tiktok.com/player/v1/${id}?${params}`
}

export function tiktokProfileUrl(handle: string): string {
  return `https://www.tiktok.com/@${handle}`
}

/** The bare player URL, for structured data (no autoplay or UI parameters). */
export function tiktokEmbedUrl(id: string): string {
  return `https://www.tiktok.com/player/v1/${id}`
}

/** Each story's own page. */
export function storyPath(slug: string): string {
  return `/stories/${slug}`
}

/**
 * The generated 1200×630 thumbnail for a story (app/stories/[slug]/thumbnail.png).
 *
 * The image is served with a long immutable cache, so the URL carries the row's
 * `updated_at`: editing the title in the admin produces a new URL instead of a
 * stale cached picture.
 */
export function storyThumbnailPath(video: Pick<Video, 'slug' | 'updated_at'>): string {
  const version = Math.floor(new Date(video.updated_at).getTime() / 1000) || 0
  return `/stories/${video.slug}/thumbnail.png?v=${version}`
}

/** 47 → "PT47S", 125 → "PT2M5S" (ISO 8601, for VideoObject). */
export function isoDuration(seconds: number | null | undefined): string | undefined {
  if (!seconds || seconds <= 0) return undefined
  const total = Math.round(seconds)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `PT${h ? `${h}H` : ''}${m ? `${m}M` : ''}${s || (!h && !m) ? `${s}S` : ''}`
}

/** "2026-10-16" → "16 Oct 2026". */
export function formatPostedDate(date: string | null | undefined): string | null {
  if (!date) return null
  const d = new Date(`${date}T00:00:00Z`)
  if (Number.isNaN(d.getTime())) return null
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
}

/**
 * Story topics: what a visitor filters by on /stories, and what picks a story's
 * poster colours.
 *
 * Categories alone are too coarse for this: most expat stories are filed under
 * Lifestyle, which made a filter of "Lifestyle (30)" useless and a grid of the
 * same colour. Topics come from the guides a story is tagged with, so one story
 * can sit under several ("Cost of living" and "Housing"), plus its category for
 * the topics that have one.
 */
export type StoryTopic = 'cost' | 'housing' | 'community' | 'safety' | 'health' | 'transport' | 'moving' | 'daily'

export const STORY_TOPICS: { id: StoryTopic; label: string }[] = [
  { id: 'cost', label: 'Cost of living' },
  { id: 'housing', label: 'Housing' },
  { id: 'community', label: 'Friends & community' },
  { id: 'safety', label: 'Safety' },
  { id: 'health', label: 'Health' },
  { id: 'transport', label: 'Getting around' },
  { id: 'moving', label: 'Moving here' },
  { id: 'daily', label: 'Daily life' },
]

const TOPIC_GUIDES: Partial<Record<StoryTopic, string[]>> = {
  cost: ['cost-of-living-da-nang'],
  housing: [
    'apartment-for-rent-da-nang', 'house-for-rent-da-nang', 'furnished-apartment-da-nang-long-term',
    'best-neighborhoods-da-nang-expats', 'best-neighborhoods-expats-da-nang',
  ],
  community: ['making-friends-in-da-nang', 'da-nang-expat-groups-meetups'],
  safety: ['is-da-nang-safe'],
  health: ['healthcare-da-nang'],
  transport: ['getting-around-da-nang', 'motorbike-rental-da-nang', 'vietnamese-driving-licence-da-nang'],
  moving: ['moving-to-da-nang', 'digital-nomad-da-nang', 'visa-options-da-nang'],
  daily: ['living-in-da-nang', 'expat-life-da-nang', 'coworking-da-nang'],
}

const CATEGORY_TOPIC: Partial<Record<VideoCategory, StoryTopic>> = {
  Housing: 'housing',
  Health: 'health',
  Transport: 'transport',
  Visas: 'moving',
}

/** Every topic a story belongs to, in STORY_TOPICS order. Never empty. */
export function storyTopics(video: Pick<Video, 'category' | 'guide_slugs'>): StoryTopic[] {
  const found = new Set<StoryTopic>()
  const fromCategory = CATEGORY_TOPIC[video.category]
  if (fromCategory) found.add(fromCategory)
  for (const [topic, guides] of Object.entries(TOPIC_GUIDES) as [StoryTopic, string[]][]) {
    if (video.guide_slugs.some((g) => guides.includes(g))) found.add(topic)
  }
  if (found.size === 0) found.add('daily')
  return STORY_TOPICS.map((t) => t.id).filter((id) => found.has(id))
}

/**
 * The one topic a story is shown as. Its own category wins when it has a topic
 * (a Housing story is housing even if it mentions costs); otherwise the most
 * specific guide tag, with "Daily life" last.
 */
export function primaryTopic(video: Pick<Video, 'category' | 'guide_slugs'>): StoryTopic {
  const fromCategory = CATEGORY_TOPIC[video.category]
  if (fromCategory) return fromCategory
  const topics = storyTopics(video)
  for (const id of ['health', 'cost', 'safety', 'community', 'transport', 'moving', 'daily', 'housing'] as StoryTopic[]) {
    if (topics.includes(id)) return id
  }
  return 'daily'
}

export function topicLabel(topic: StoryTopic): string {
  return STORY_TOPICS.find((t) => t.id === topic)?.label ?? 'Daily life'
}

/**
 * Poster colours per topic, used when a story has no uploaded image. Hex values
 * because the same palette feeds the generated thumbnail, where Tailwind
 * classes do not exist.
 */
export const TOPIC_PALETTE: Record<StoryTopic, { from: string; via: string; to: string; glow: string }> = {
  cost: { from: '#F5A623', via: '#D9772B', to: '#5A2E14', glow: '#FFE08A' },
  housing: { from: '#1D9E75', via: '#0F6E56', to: '#0A3A5C', glow: '#5DE0B5' },
  community: { from: '#8B5CF6', via: '#5B3DC4', to: '#221A5C', glow: '#C9B5FF' },
  safety: { from: '#14B8A6', via: '#0E7C86', to: '#0B3B4F', glow: '#8FF0E2' },
  health: { from: '#E25D5D', via: '#A63A50', to: '#3A1F4A', glow: '#FFB3A7' },
  transport: { from: '#3B82F6', via: '#2556B8', to: '#13235C', glow: '#9CC3FF' },
  moving: { from: '#1AA5D8', via: '#1B6FA8', to: '#0A3A5C', glow: '#A8E6FF' },
  daily: { from: '#F08A5D', via: '#C2547A', to: '#3B2A6B', glow: '#FFD08A' },
}

/** 47 → "0:47", 125 → "2:05". */
export function formatDuration(seconds: number | null | undefined): string | null {
  if (!seconds || seconds <= 0) return null
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

/** "0:47" or "47" → 47. Anything unreadable → null. */
export function parseDuration(value: string): number | null {
  const trimmed = value.trim()
  if (!trimmed) return null
  const parts = trimmed.split(':').map((p) => Number(p))
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) return null
  const seconds = parts.reduce((total, n) => total * 60 + n, 0)
  return seconds > 0 ? Math.round(seconds) : null
}

/**
 * "#DaNang, expatlife #Vinmec" → ["#DaNang", "#expatlife", "#Vinmec"].
 * Keeps the casing as typed, drops duplicates regardless of case.
 */
export function normalizeHashtags(input: string | string[]): string[] {
  const raw = Array.isArray(input) ? input.join(' ') : input
  const seen = new Set<string>()
  const out: string[] = []
  for (const token of raw.split(/[\s,]+/)) {
    const tag = token.replace(/^#+/, '').replace(/[^\p{L}\p{N}_]/gu, '')
    if (!tag) continue
    const key = tag.toLowerCase()
    if (seen.has(key)) continue
    seen.add(key)
    out.push(`#${tag}`)
  }
  return out
}

/** Lowercase, dash-separated, accents removed — the same rules as the directory slugs. */
export function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    // "Expat's" → "expats", "$1,000" → "1000", rather than "expat-s" and "1-000".
    .replace(/['’]/g, '')
    .replace(/(\d),(\d)/g, '$1$2')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/g, '')
}

export interface ParsedSummary {
  hashtags: string[]
  title: string
  bullets: string[]
}

/**
 * Reads a summary written in the agreed format back into fields:
 *
 *   Hashtags: #DaNang #ExpatsDaNang #Vinmec
 *   5 Hospital Tips for Foreigners in Da Nang
 *   - If you get sick, head to Vinmec International Hospital.
 *   - Bring your passport…
 *
 * Tolerates markdown decoration (> quotes, **bold**, "Title:" labels) so a
 * block copied out of a chat pastes cleanly.
 */
export function parseSummaryBlock(text: string): ParsedSummary {
  const hashtags: string[] = []
  const bullets: string[] = []
  let title = ''

  for (const rawLine of text.split(/\r?\n/)) {
    const line = rawLine
      .replace(/^\s*>\s?/, '')
      .replace(/\*\*/g, '')
      .trim()
    if (!line) continue

    const bullet = line.match(/^(?:[-•*–]|\d+[.)])\s+(.*)$/)
    if (bullet) {
      if (bullet[1].trim()) bullets.push(bullet[1].trim())
      continue
    }

    const withoutLabel = line.replace(/^(hashtags?|tags?)\s*:\s*/i, '')
    const tokens = withoutLabel.split(/\s+/)
    if (tokens.length > 0 && tokens.every((t) => t.startsWith('#'))) {
      hashtags.push(...normalizeHashtags(withoutLabel))
      continue
    }

    if (!title) {
      title = line.replace(/^(title|tiêu đề)\s*:\s*/i, '').trim()
    }
  }

  return { hashtags: normalizeHashtags(hashtags), title, bullets }
}
