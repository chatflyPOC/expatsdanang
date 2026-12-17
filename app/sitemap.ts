import { MetadataRoute } from 'next'
import { SERVICES } from '@/lib/services'
import { GUIDES } from '@/lib/guides'
import { SITE } from '@/lib/seo'
import { createAdminClient } from '@/lib/supabase/server'
import { getBusinessSitemapRows, getCategoryCounts } from '@/lib/directory'
import { getVideosSitemapInfo } from '@/lib/videos-server'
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
  motorbike: ListingRow[]
}> {
  try {
    const supabase = createAdminClient()
    const [housingRes, motorbikeRes] = await Promise.all([
      supabase.from('housing_listings').select('id, created_at').eq('status', 'available'),
      supabase.from('motorbike_listings').select('id, created_at').eq('status', 'available'),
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

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const [
    { housing: housingListings, motorbike: motorbikeListings },
    businessRows,
    categoryCounts,
    sponsoredGuides,
    videoInfo,
  ] = await Promise.all([
    getListingRows(),
    getBusinessSitemapRows(),
    getCategoryCounts(),
    getSponsoredGuideRows(),
    getVideosSitemapInfo(),
  ])

  const staticPages: MetadataRoute.Sitemap = [
    { url: SITE.url, lastModified: now, changeFrequency: 'weekly', priority: 1 },
    { url: `${SITE.url}/get-help`, lastModified: now, changeFrequency: 'monthly', priority: 0.9 },
    { url: `${SITE.url}/guides`, lastModified: now, changeFrequency: 'weekly', priority: 0.8 },
    { url: `${SITE.url}/about`, lastModified: now, changeFrequency: 'monthly', priority: 0.5 },
    { url: `${SITE.url}/faq`, lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE.url}/housing`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE.url}/motorbike-rental`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE.url}/directory`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE.url}/advertise`, lastModified: now, changeFrequency: 'monthly', priority: 0.4 },
  ]

  // /stories is noindex while it has no published videos (see app/stories/page.tsx),
  // so it joins the sitemap only once there is something on it.
  const videoPages: MetadataRoute.Sitemap =
    videoInfo.count > 0
      ? [{ url: `${SITE.url}/stories`, lastModified: videoInfo.lastModified ?? now, changeFrequency: 'weekly', priority: 0.7 }]
      : []

  // Category pages are the directory's search-intent landing pages
  // ("English-speaking dentists in Da Nang"), so they rank above individual
  // listings and are always present, with or without rows behind them.
  // Only categories that actually hold something. An empty category page is
  // noindex (see app/directory/[category]/page.tsx), and submitting a URL we
  // ask Google not to index is a contradiction it reports back as an error.
  const directoryCategoryPages: MetadataRoute.Sitemap = CATEGORIES.filter(
    (c) => (categoryCounts[c.slug] ?? 0) > 0
  ).map((c) => ({
    url: `${SITE.url}/directory/${c.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const directoryPages: MetadataRoute.Sitemap = businessRows.map((b) => ({
    url: `${SITE.url}/directory/${b.category}/${b.slug}`,
    lastModified: b.updated_at ? new Date(b.updated_at) : now,
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const servicePages: MetadataRoute.Sitemap = SERVICES.filter((s) => !s.hubPath).map((s) => ({
    url: `${SITE.url}/services/${s.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.8,
  }))

  const guidePages: MetadataRoute.Sitemap = GUIDES.map((g) => ({
    url: `${SITE.url}/guides/${g.slug}`,
    // Use publication date if available; fall back to September 2026 for new content
    lastModified: g.updated === 'September 2026' ? now : new Date('2026-06-22'),
    changeFrequency: 'weekly',
    priority: g.updated === 'September 2026' ? 0.9 : 0.85, // Boost priority for fresh content
  }))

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

  const motorbikePages: MetadataRoute.Sitemap = (motorbikeListings ?? []).map((l) => ({
    url: `${SITE.url}/motorbike-rental/${l.id}`,
    lastModified: l.created_at ? new Date(l.created_at) : now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }))

  return [
    ...staticPages,
    ...videoPages,
    ...servicePages,
    ...guidePages,
    ...sponsoredGuidePages,
    ...housingPages,
    ...motorbikePages,
    ...directoryCategoryPages,
    ...directoryPages,
  ]
}
