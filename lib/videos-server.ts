import { cache } from 'react'
import { createAdminClient } from '@/lib/supabase/server'
import { PublicVideo, Video, VIDEO_PUBLIC_COLUMNS } from '@/lib/videos'

/**
 * Server-side reads for the video sections.
 *
 * Same contract as lib/directory.ts: every query is wrapped so an unreachable
 * database, or a missing `videos` table before migration 012 is applied,
 * renders as "no videos" instead of failing the page. A guide must never break
 * because its optional video strip could not load.
 */

/** Resolves each video's `business_id` to a link to its directory page. */
async function attachPlaces(videos: Video[]): Promise<PublicVideo[]> {
  const ids = [...new Set(videos.map((v) => v.business_id).filter((id): id is string => !!id))]
  if (ids.length === 0) return videos.map((v) => ({ ...v, place: null }))

  const places = new Map<string, { name: string; href: string }>()
  try {
    const { data } = await createAdminClient()
      .from('businesses')
      .select('id, name, slug, category')
      .in('id', ids)
      .eq('status', 'published')
    for (const b of (data as { id: string; name: string; slug: string; category: string }[] | null) ?? []) {
      places.set(b.id, { name: b.name, href: `/directory/${b.category}/${b.slug}` })
    }
  } catch {
    // A missing place link is cosmetic; show the videos without it.
  }
  return videos.map((v) => ({ ...v, place: v.business_id ? places.get(v.business_id) ?? null : null }))
}

/**
 * Every published video, featured first. Wrapped in React `cache` so the page
 * and its `generateMetadata` share one query per render.
 */
export const getPublishedVideos = cache(async (): Promise<PublicVideo[]> => {
  try {
    const { data, error } = await createAdminClient()
      .from('videos')
      .select(VIDEO_PUBLIC_COLUMNS)
      .eq('status', 'published')
      .order('featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
    if (error) {
      console.error('[videos] getPublishedVideos:', error.message)
      return []
    }
    return attachPlaces((data as unknown as Video[] | null) ?? [])
  } catch (error) {
    console.error('[videos] getPublishedVideos failed:', error)
    return []
  }
})

/** Published videos tagged with a guide, for the "What expats say" strip. */
export async function getVideosForGuide(guideSlug: string, limit = 3): Promise<PublicVideo[]> {
  try {
    const { data, error } = await createAdminClient()
      .from('videos')
      .select(VIDEO_PUBLIC_COLUMNS)
      .eq('status', 'published')
      .contains('guide_slugs', [guideSlug])
      .order('featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) {
      console.error('[videos] getVideosForGuide:', error.message)
      return []
    }
    return attachPlaces((data as unknown as Video[] | null) ?? [])
  } catch {
    return []
  }
}

/** How many videos are live and when the newest change was, for the sitemap. */
export async function getVideosSitemapInfo(): Promise<{ count: number; lastModified: Date | null }> {
  try {
    const { data, error } = await createAdminClient()
      .from('videos')
      .select('updated_at')
      .eq('status', 'published')
      .order('updated_at', { ascending: false })
    if (error) {
      console.error('[sitemap] videos query failed:', error.message)
      return { count: 0, lastModified: null }
    }
    const rows = (data as { updated_at: string }[] | null) ?? []
    return { count: rows.length, lastModified: rows[0] ? new Date(rows[0].updated_at) : null }
  } catch {
    return { count: 0, lastModified: null }
  }
}
