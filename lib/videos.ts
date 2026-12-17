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
