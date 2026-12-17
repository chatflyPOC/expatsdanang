import { cache } from 'react'
import { createAdminClient } from '@/lib/supabase/server'
import { primaryTopic, PublicVideo, storyTopics, Video, VIDEO_PUBLIC_COLUMNS } from '@/lib/videos'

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

/** One published story by slug, or null. Cached so the page and its metadata share the query. */
export const getPublishedVideoBySlug = cache(async (slug: string): Promise<PublicVideo | null> => {
  try {
    const { data, error } = await createAdminClient()
      .from('videos')
      .select(VIDEO_PUBLIC_COLUMNS)
      .eq('status', 'published')
      .eq('slug', slug)
      .maybeSingle()
    if (error) {
      console.error('[videos] getPublishedVideoBySlug:', error.message)
      return null
    }
    if (!data) return null
    const [video] = await attachPlaces([data as unknown as Video])
    return video
  } catch {
    return null
  }
})

/**
 * Other stories to show under a story: same topic first, then the rest, in the
 * usual order. Reuses the cached full list, which the story pages already need
 * for nothing else, so it costs one query per render at most.
 */
export async function getRelatedVideos(video: PublicVideo, limit = 3): Promise<PublicVideo[]> {
  const others = (await getPublishedVideos()).filter((v) => v.id !== video.id)
  const topic = primaryTopic(video)
  const sameTopic = others.filter((v) => storyTopics(v).includes(topic))
  const rest = others.filter((v) => !storyTopics(v).includes(topic))
  return [...sameTopic, ...rest].slice(0, limit)
}

/** The first `limit` published stories in display order, for the homepage strip. */
export async function getTopVideos(limit = 4): Promise<PublicVideo[]> {
  try {
    const { data, error } = await createAdminClient()
      .from('videos')
      .select(VIDEO_PUBLIC_COLUMNS)
      .eq('status', 'published')
      .order('featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
      .limit(limit)
    if (error) {
      console.error('[videos] getTopVideos:', error.message)
      return []
    }
    return (data as unknown as Video[] | null ?? []).map((v) => ({ ...v, place: null }))
  } catch {
    return []
  }
}

/** The columns the sitemap needs for each story page and its <video:video> entry. */
export type VideoSitemapRow = Pick<
  Video,
  'slug' | 'title' | 'bullets' | 'tiktok_id' | 'duration_seconds' | 'posted_at' | 'created_at' | 'updated_at'
>

/** Every published story, for the sitemap. Empty if the database cannot be reached. */
export async function getVideoSitemapRows(): Promise<VideoSitemapRow[]> {
  try {
    const { data, error } = await createAdminClient()
      .from('videos')
      .select('slug, title, bullets, tiktok_id, duration_seconds, posted_at, created_at, updated_at')
      .eq('status', 'published')
      .order('updated_at', { ascending: false })
    if (error) {
      console.error('[sitemap] videos query failed:', error.message)
      return []
    }
    return (data as VideoSitemapRow[] | null) ?? []
  } catch {
    return []
  }
}
