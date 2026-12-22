import { MetadataRoute } from 'next'
import { SERVICES } from '@/lib/services'
import { guideLastModified } from '@/lib/guides'
import { getPublishedGuideRows, liveGuidesFromRows } from '@/lib/guides-server'
import { SITE } from '@/lib/seo'
import { AUTHORS, authorPath } from '@/lib/authors'
import { isBusinessIndexable, isCategoryIndexable, isMotorbikeIndexable, type MotorbikeIndexFields } from '@/lib/indexing'
import { createAdminClient } from '@/lib/supabase/server'
import { getBusinessSitemapRows, getCategoryCounts } from '@/lib/directory'
import { getVideoSitemapRows } from '@/lib/videos-server'
import { getUpcomingOccurrences } from '@/lib/events-server'
import { eventPath, nextPerEvent } from '@/lib/events'
import { storyPath, storyThumbnailPath, tiktokEmbedUrl } from '@/lib/videos'
import { CATEGORIES } from '@/types/directory'

/**
 * Regenerate hourly rather than pinning listings to build time, so newly
 * published inventory reaches the sitemap within the hour instead of waiting
 * for the next deploy.
 */
export const revalidate = 3600

interface ListingRow {
  id: string
  created_at: string | null
}

/**
 * Listing rows for the sitemap, or empty if the database can't be reached.
 *
 * This route is prerendered, so an unreachable Supabase (missing env vars in a
 * preview environment, an outage mid-deploy) used to throw and fail the whole
 * build. A sitemap missing its dynamic entries is recoverable on the next
 * revalidation; a blocked deploy is not.
 */
async function getListingRows(): Promise<{
  housing: ListingRow[]
  motorbike: (ListingRow & MotorbikeIndexFields)[]
}> {
  try {
    const supabase = createAdminClient()
    const [housingRes, motorbikeRes] = await Promise.all([
      supabase.from('housing_listings').select('id, created_at').eq('status', 'available'),
      supabase.from('motorbike_listings').select('id, created_at, engine_cc, year_made, color').eq('status', 'available'),
    ])
    // Supabase reports a bad column as `error`, not a thrown exception. Reading
    // only `data` meant a query naming a non-existent column returned null and
    // silently produced a listing-free sitemap — which is exactly what happened
    // with `updated_at`, a column neither table has. Log it loudly instead.
    for (const [table, res] of [
      ['housing_listings', housingRes],
      ['motorbike_listings', motorbikeRes],
    ] as const) {
      if (res.error) {
        console.error(`[sitemap] ${table} query failed: ${res.error.message}`)
      }
    }
    return { housing: housingRes.data ?? [], motorbike: motorbikeRes.data ?? [] }
  } catch (error) {
    console.error('[sitemap] listing lookup failed, emitting static routes only:', error)
    return { housing: [], motorbike: [] }
  }
}

/** Published sponsored guides (database-backed), or none if unreachable. */
async function getSponsoredGuideRows(): Promise<{ slug: string; updated_at: string | null }[]> {
  try {
    const { data, error } = await createAdminClient()
      .from('guides')
      .select('slug, updated_at')
      .eq('status', 'published')
      .eq('sponsored', true)
    if (error) {
      console.error(`[sitemap] sponsored guides query failed: ${error.message}`)
      return []
    }
    return data ?? []
  } catch {
    return []
  }
}

/** Next's sitemap serializer does not escape video fields, and titles carry "&". */
function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const [
    { housing: housingListings, motorbike: motorbikeListings },
    businessRows,
    categoryCounts,
    sponsoredGuides,
    videoRows,
    publishedGuideRows,
    eventOccurrences,
  ] = await Promise.all([
    getListingRows(),
    getBusinessSitemapRows(),
    getCategoryCounts(),
    getSponsoredGuideRows(),
    getVideoSitemapRows(),
    getPublishedGuideRows(),
    getUpcomingOccurrences(),
  ])

  // No lastmod here: we do not track when these change, and the `now` they used to
  // send on every fetch teaches Google to distrust the dates that are real.
  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE.url, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE.url}/get-help`, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE.url}/guides`, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE.url}/about`, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE.url}/editorial-policy`, changeFrequency: 'yearly', priority: 0.3 },
    ...Object.values(AUTHORS).map((a) => ({ url: `${SITE.url}${authorPath(a)}`, changeFrequency: 'monthly' as const, priority: 0.4 })),
    { url: `${SITE.url}/faq`, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE.url}/housing`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE.url}/motorbike-rental`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE.url}/directory`, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE.url}/advertise`, changeFrequency: 'monthly', priority: 0.4 },
    { url: `${SITE.url}/privacy`, changeFrequency: 'yearly', priority: 0.2 },
    { url: `${SITE.url}/terms`, changeFrequency: 'yearly', priority: 0.2 },
  ]

  // /stories is noindex while it has no published videos (see app/stories/page.tsx),
  // so it joins the sitemap only once there is something on it. Each story page
  // carries a <video:video> entry: the page exists to show that one video, which
  // is what Google needs before it will index a video from a page.
  const storiesLastModified = videoRows[0] ? new Date(videoRows[0].updated_at) : now
  const videoPages: MetadataRoute.Sitemap =
    videoRows.length > 0
      ? [
          { url: `${SITE.url}/stories`, lastModified: storiesLastModified, changeFrequency: 'weekly', priority: 0.7 },
          ...videoRows.map((v) => ({
            url: `${SITE.url}${storyPath(v.slug)}`,
            lastModified: new Date(v.updated_at),
            changeFrequency: 'monthly' as const,
            priority: 0.6,
            videos: [
              {
                // Next writes these fields into the XML as-is, unescaped.
                title: xmlEscape(v.title),
                thumbnail_loc: xmlEscape(`${SITE.url}${storyThumbnailPath(v)}`),
                description: xmlEscape(v.bullets.join(' ').slice(0, 2048) || v.title),
                player_loc: xmlEscape(tiktokEmbedUrl(v.tiktok_id)),
                ...(v.duration_seconds ? { duration: Math.round(v.duration_seconds) } : {}),
                publication_date: v.posted_at ? `${v.posted_at}T00:00:00+07:00` : v.created_at,
              },
            ],
          })),
        ]
      : []

  // Only events still to come: a past event's page is noindex, and so is
  // /events while the calendar is empty.
  const eventPages: MetadataRoute.Sitemap =
    eventOccurrences.length > 0
      ? [
          { url: `${SITE.url}/events`, changeFrequency: 'daily', priority: 0.8 },
          ...nextPerEvent(eventOccurrences).map((e) => ({
            url: `${SITE.url}${eventPath(e.slug)}`,
            changeFrequency: 'weekly' as const,
            priority: 0.6,
          })),
        ]
      : []

  // Category pages are the directory's search-intent landing pages
  // ("English-speaking dentists in Da Nang"), so they rank above individual
  // listings. Only categories with enough places in them: a sparse one is
  // noindex (see app/directory/[category]/page.tsx), and submitting a URL we
  // ask Google not to index is a contradiction it reports back as an error.
  const directoryCategoryPages: MetadataRoute.Sitemap = CATEGORIES.filter(
    (c) => isCategoryIndexable(categoryCounts[c.slug])
  ).map((c) => ({
    url: `${SITE.url}/directory/${c.slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const directoryPages: MetadataRoute.Sitemap = businessRows.filter(isBusinessIndexable).map((b) => ({
    url: `${SITE.url}/directory/${b.category}/${b.slug}`,
    lastModified: b.updated_at ? new Date(b.updated_at) : now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const servicePages: MetadataRoute.Sitemap = SERVICES.filter((s) => !s.hubPath).map((s) => ({
    url: `${SITE.url}/services/${s.slug}`,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  // Only guides that have a page: GUIDES also lists database-backed guides that
  // were never imported, and submitting those sent Google 19 URLs that 404.
  // Published rows GUIDES does not list (posted through /api/guides) are
  // included. lastmod is when the guide last changed — the row's updated_at, or
  // the static guide's review/update date — never `now`, which Google learns to
  // ignore.
  const guideRowUpdated = new Map(publishedGuideRows.map((r) => [r.slug, r.updated_at]))
  const guidePages: MetadataRoute.Sitemap = liveGuidesFromRows(publishedGuideRows).map((g) => {
    const rowUpdated = guideRowUpdated.get(g.slug)
    return {
      url: `${SITE.url}/guides/${g.slug}`,
      lastModified: rowUpdated ? new Date(rowUpdated) : guideLastModified(g),
      changeFrequency: 'weekly',
      priority: g.updated === 'September 2026' ? 0.9 : 0.85,
    }
  })

  const sponsoredGuidePages: MetadataRoute.Sitemap = sponsoredGuides.map((g) => ({
    url: `${SITE.url}/guides/${g.slug}`,
    lastModified: g.updated_at ? new Date(g.updated_at) : now,
    changeFrequency: 'monthly',
    priority: 0.6,
  }))

  const housingPages: MetadataRoute.Sitemap = (housingListings ?? []).map((l) => ({
    url: `${SITE.url}/rentals/${l.id}`,
    lastModified: l.created_at ? new Date(l.created_at) : now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  const motorbikePages: MetadataRoute.Sitemap = (motorbikeListings ?? []).filter(isMotorbikeIndexable).map((l) => ({
    url: `${SITE.url}/motorbike-rental/${l.id}`,
    lastModified: l.created_at ? new Date(l.created_at) : now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  return [
    ...staticPages,
    ...videoPages,
    ...eventPages,
    ...servicePages,
    ...guidePages,
    ...sponsoredGuidePages,
    ...housingPages,
    ...motorbikePages,
    ...directoryCategoryPages,
    ...directoryPages,
  ]
}
