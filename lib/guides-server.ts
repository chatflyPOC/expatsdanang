import { cache } from 'react'
import { createPublicClient } from '@/lib/supabase/server'
import { GUIDES, STATIC_GUIDE_SLUGS, liveGuides, type GuideCategory, type GuideMeta } from '@/lib/guides'
import { GUIDE_CATEGORIES } from '@/lib/advertise'

/**
 * Server-side reads for which database guides exist.
 *
 * Read with the publishable key (RLS exposes published rows only) so the
 * calling page stays ISR-cacheable. An unreachable database yields no rows,
 * which leaves the static guides linked and drops the database ones: a missing
 * link costs less than one that 404s.
 */

export interface PublishedGuideRow {
  slug: string
  title: string
  excerpt: string
  category: string
  read_time: string | null
  updated_at: string | null
  published_at: string | null
  sponsored: boolean | null
}

/** Every published row in `guides`, editorial and sponsored. One query per render. */
export const getPublishedGuideRows = cache(async (): Promise<PublishedGuideRow[]> => {
  try {
    const { data, error } = await createPublicClient()
      .from('guides')
      .select('slug, title, excerpt, category, read_time, updated_at, published_at, sponsored')
      .eq('status', 'published')
    if (error) {
      console.error('[guides] published rows:', error.message)
      return []
    }
    return (data as PublishedGuideRow[] | null) ?? []
  } catch (error) {
    console.error('[guides] published rows lookup failed:', error)
    return []
  }
})

/** "June 2026", the label format GUIDES uses, or '' when there is no date. */
function monthLabel(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })
}

function isGuideCategory(value: string): value is GuideCategory {
  return (GUIDE_CATEGORIES as readonly string[]).includes(value)
}

/**
 * The editorial guides that have a page: the GUIDES entries that are live, in
 * GUIDES order, then the published editorial rows GUIDES does not list, newest
 * first.
 *
 * Those extra rows are guides published through POST /api/guides (or written
 * in the admin under a new slug). Before, the hub, the sitemap and the related-
 * guides sidebars listed GUIDES entries only, so such a guide had a page that
 * nothing linked to. Sponsored rows stay out: the hub and the sitemap list them
 * on their own.
 */
export function liveGuidesFromRows(rows: readonly PublishedGuideRow[]): GuideMeta[] {
  const curated = liveGuides(rows.map((r) => r.slug))
  const listed = new Set(GUIDES.map((g) => g.slug))
  const extra = rows
    .filter((r) =>
      !r.sponsored && !listed.has(r.slug) && !STATIC_GUIDE_SLUGS.has(r.slug) && isGuideCategory(r.category))
    .sort((a, b) => (b.published_at ?? '').localeCompare(a.published_at ?? ''))
    .map((r): GuideMeta => ({
      slug: r.slug,
      title: r.title,
      excerpt: r.excerpt,
      category: r.category as GuideCategory,
      readTime: r.read_time ?? '',
      updated: monthLabel(r.updated_at ?? r.published_at),
      published: monthLabel(r.published_at) || undefined,
    }))
  return [...curated, ...extra]
}

/** The editorial guides that have a page; see liveGuidesFromRows. */
export const getLiveGuides = cache(async (): Promise<GuideMeta[]> => {
  return liveGuidesFromRows(await getPublishedGuideRows())
})
