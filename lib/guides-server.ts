import { cache } from 'react'
import { createPublicClient } from '@/lib/supabase/server'
import { liveGuides, type GuideMeta } from '@/lib/guides'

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
  updated_at: string | null
  sponsored: boolean | null
}

/** Every published row in `guides`, editorial and sponsored. One query per render. */
export const getPublishedGuideRows = cache(async (): Promise<PublishedGuideRow[]> => {
  try {
    const { data, error } = await createPublicClient()
      .from('guides')
      .select('slug, updated_at, sponsored')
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

/** The editorial guides that have a page, in GUIDES order. */
export const getLiveGuides = cache(async (): Promise<GuideMeta[]> => {
  const rows = await getPublishedGuideRows()
  return liveGuides(rows.map((r) => r.slug))
})
