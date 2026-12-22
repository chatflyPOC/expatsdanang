import { cache } from 'react'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/server'
import { ViewBeacon } from '@/components/rentals/ViewBeacon'
import {
  PUBLIC_COLUMNS,
  HousingListingPublic,
  typeLabel,
  fmtPrice,
} from '@/types/housing'
import { PreferencesProvider } from '@/components/rentals/PreferencesContext'
import { ImageGallery } from '@/components/rentals/ImageGallery'
import { PriceBlock } from '@/components/rentals/PriceBlock'
import { SpecsGrid } from '@/components/rentals/SpecsGrid'
import { AmenityGrid } from '@/components/rentals/AmenityGrid'
import { FeeTable } from '@/components/rentals/FeeTable'
import { LeaseTerms } from '@/components/rentals/LeaseTerms'
import { AreaMap } from '@/components/rentals/AreaMap'
import { TitleBlock } from '@/components/rentals/TitleBlock'
import { StickyMobileBar } from '@/components/rentals/StickyMobileBar'
import { SimilarSection } from '@/components/rentals/SimilarSection'
import type { Metadata } from 'next'
import { absoluteUrl, OG_IMAGE, orgRef, SITE } from '@/lib/seo'
import { NOINDEX } from '@/lib/indexing'
import { HUB_LINKS } from '@/lib/internal-links'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RelatedLinks } from '@/components/RelatedLinks'

// ── Security: PUBLIC_COLUMNS never includes lat, lng, owner_name, owner_phone,
//             owner_zalo, exact_address, commission_note, admin_notes, listing_source

interface Props {
  params: Promise<{ id: string }>
}

// Hourly, plus on-demand revalidation from the admin Housing tab. This page used
// to render per request (2–4.7s to first byte), which Googlebot reads as a host
// it must crawl slowly.
export const revalidate = 3600

/**
 * Prerender every listing that has a page; a listing added later renders on its
 * first visit and is then cached. A dynamic segment needs this to be ISR-cached
 * at all in this Next version.
 */
export async function generateStaticParams() {
  try {
    const { data, error } = await createAdminClient()
      .from('housing_listings')
      .select('id')
      .in('status', ['available', 'pending'])
    if (error) throw error
    return ((data as { id: string }[] | null) ?? []).map((l) => ({ id: l.id }))
  } catch (error) {
    // An unreachable database must not fail the build; pages render on demand.
    console.error('[rentals] generateStaticParams:', error)
    return []
  }
}

const getListing = cache(async (id: string): Promise<HousingListingPublic | null> => {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('housing_listings')
    .select(PUBLIC_COLUMNS)
    .eq('id', id)
    .in('status', ['available', 'pending'])
    .single()
  return data ? (data as unknown as HousingListingPublic) : null
})

function scoreSimilar(
  candidate: HousingListingPublic,
  target: HousingListingPublic
): number {
  let score = 0
  if (candidate.district === target.district) score += 50
  if (candidate.type === target.type) score += 25
  if (
    candidate.bedrooms !== null &&
    target.bedrooms !== null &&
    candidate.bedrooms === target.bedrooms
  ) score += 15
  const lo = target.price_usd * 0.75
  const hi = target.price_usd * 1.25
  if (candidate.price_usd >= lo && candidate.price_usd <= hi) score += 10
  return score
}

async function getSimilar(
  listing: HousingListingPublic
): Promise<HousingListingPublic[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('housing_listings')
    .select(PUBLIC_COLUMNS)
    .in('status', ['available', 'pending'])
    .neq('id', listing.id)
    .limit(20)
  if (!data) return []

  const candidates = data as unknown as HousingListingPublic[]
  return candidates
    .map(c => ({ listing: c, score: scoreSimilar(c, listing) }))
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ listing }) => listing)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const listing = await getListing(id)
  if (!listing) return { title: 'Listing not found', ...NOINDEX }

  // "(serviced apart-hotel)" and the like are dropped: they push the useful part of
  // the title past what a search result shows.
  const name = listing.title_en.replace(/\s*\([^)]*\)/g, '').trim()
  const title = `${name}, ${listing.district_label}`
  const bedrooms = listing.bedrooms ? `${listing.bedrooms}-bedroom ` : ''
  const description = `${name}: ${bedrooms}${listing.type === 'studio' ? 'studio' : 'home'} for rent in ${listing.district_label}, Da Nang${
    listing.area_sqm ? `, ${listing.area_sqm}m²` : ''
  }, from ${fmtPrice(listing.price_usd, false)} a month. See photos, fees, deposit and lease terms.`

  const cover = listing.images?.[listing.cover_image_index ?? 0]

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `/rentals/${id}`,
      siteName: SITE.name,
      locale: SITE.locale,
      images: [{ url: cover ?? OG_IMAGE }],
      type: 'article',
    },
    alternates: { canonical: `/rentals/${id}` },
  }
}

export default async function RentalDetailPage({ params }: Props) {
  const { id } = await params

  const listing = await getListing(id)
  if (!listing) notFound()

  const similar = await getSimilar(listing)

  const isNew = Date.now() - new Date(listing.created_at).getTime() < 7 * 86400_000
  const isPending = listing.status === 'pending'

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': listing.type === 'house' || listing.type === 'villa' ? 'House' : 'Apartment',
    name: listing.title_en,
    description: `${typeLabel(listing.type)} for rent in ${listing.district_label}, Da Nang`,
    address: {
      '@type': 'PostalAddress',
      addressLocality: listing.district_label,
      addressRegion: 'Da Nang',
      addressCountry: 'VN',
    },
    numberOfRooms: listing.bedrooms ?? undefined,
    floorSize: listing.area_sqm
      ? { '@type': 'QuantitativeValue', value: listing.area_sqm, unitCode: 'MTK' }
      : undefined,
    offers: {
      '@type': 'Offer',
      price: listing.price_usd,
      priceCurrency: 'USD',
      offeredBy: orgRef(),
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: listing.price_usd,
        priceCurrency: 'USD',
        unitText: 'MONTH',
      },
    },
    image: (listing.images ?? []).slice(0, 5).map((src) => (/^https?:\/\//i.test(src) ? src : absoluteUrl(src))),
    url: absoluteUrl(`/rentals/${listing.id}`),
  }

  return (
    <PreferencesProvider>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      {/* Counted from the browser: a cached page no longer renders per visit. */}
      <ViewBeacon id={listing.id} />

      <div className="min-h-screen bg-white pb-28 lg:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">

          <Breadcrumbs
            className="mb-5"
            items={[
              { name: 'Home', path: '/' },
              { name: 'Housing', path: '/housing' },
              { name: listing.title_en, path: `/rentals/${listing.id}` },
            ]}
          />

          {/* Gallery — full width */}
          <div className="mb-6">
            <ImageGallery
              images={listing.images ?? []}
              videoUrl={listing.video_url}
              alt={listing.title_en}
            />
          </div>

          {/* 2-column layout */}
          <div className="flex flex-col lg:flex-row gap-8">

            {/* ── Left: main content */}
            <div className="flex-1 min-w-0 space-y-8">
              <TitleBlock listing={listing} isNew={isNew} isPending={isPending} />
              <SpecsGrid listing={listing} />

              <Section title="Amenities">
                <AmenityGrid listing={listing} />
              </Section>

              <Section title="Cost breakdown">
                <FeeTable listing={listing} />
              </Section>

              <Section title="Lease terms">
                <LeaseTerms listing={listing} />
              </Section>

              <Section title="Area">
                <AreaMap listing={listing} />
              </Section>

              <RelatedLinks title="Before you sign a lease" links={HUB_LINKS.rental} />

              {similar.length > 0 && (
                <SimilarSection listings={similar} />
              )}
            </div>

            {/* ── Right: sticky price block (desktop only) */}
            <div className="hidden lg:block w-[340px] flex-none">
              <PriceBlock listing={listing} />
            </div>
          </div>
        </div>
      </div>

      {/* Mobile sticky bottom bar */}
      <StickyMobileBar
        listingId={listing.id}
        listingTitle={listing.title_en}
        priceUsd={listing.price_usd}
        priceVnd={listing.price_vnd}
      />
    </PreferencesProvider>
  )
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="text-base font-semibold text-gray-900 mb-4">{title}</h2>
      {children}
    </div>
  )
}
