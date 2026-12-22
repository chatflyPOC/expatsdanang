import { cache } from 'react'
import { notFound } from 'next/navigation'
import { createAdminClient } from '@/lib/supabase/server'
import { PUBLIC_COLUMNS, MotorbikeListing, typeLabel } from '@/types/motorbike'
import { ImageGallery } from '@/components/rentals/ImageGallery'
import { MotorbikeSpecs } from '@/components/motorbike/MotorbikeSpecs'
import { MotorbikeEquipment } from '@/components/motorbike/MotorbikeEquipment'
import { MotorbikePricing } from '@/components/motorbike/MotorbikePricing'
import { MotorbikeStickyBar } from '@/components/motorbike/MotorbikeStickyBar'
import { MotorbikeCard } from '@/components/motorbike/MotorbikeCard'
import { absoluteUrl, OG_IMAGE, orgRef, SITE } from '@/lib/seo'
import { isMotorbikeIndexable, NOINDEX } from '@/lib/indexing'
import { HUB_LINKS } from '@/lib/internal-links'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RelatedLinks } from '@/components/RelatedLinks'
import type { Metadata } from 'next'
import { DeliveryIcon, InfoIcon, PinIcon, StarIcon } from '@/components/icons'

interface Props {
  params: Promise<{ id: string }>
}

// Hourly, plus on-demand revalidation from the admin Motorbike tab. Rendering
// per request made this page slow enough for Googlebot to throttle its crawl.
export const revalidate = 3600

/**
 * Prerender every available bike; one listed later renders on its first visit
 * and is then cached. A dynamic segment needs this to be ISR-cached at all.
 */
export async function generateStaticParams() {
  try {
    const { data, error } = await createAdminClient()
      .from('motorbike_listings')
      .select('id')
      .eq('status', 'available')
    if (error) throw error
    return ((data as { id: string }[] | null) ?? []).map((l) => ({ id: l.id }))
  } catch (error) {
    // An unreachable database must not fail the build; pages render on demand.
    console.error('[motorbike] generateStaticParams:', error)
    return []
  }
}

const getListing = cache(async (id: string): Promise<MotorbikeListing | null> => {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('motorbike_listings')
    .select(PUBLIC_COLUMNS)
    .eq('id', id)
    .eq('status', 'available')
    .single()
  return data ? (data as unknown as MotorbikeListing) : null
})

async function getSimilar(listing: MotorbikeListing): Promise<MotorbikeListing[]> {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('motorbike_listings')
    .select(PUBLIC_COLUMNS)
    .eq('status', 'available')
    .neq('id', listing.id)
    .limit(12)
  if (!data) return []

  return (data as unknown as MotorbikeListing[])
    .map(c => {
      let score = 0
      if (c.district === listing.district) score += 50
      if (c.type === listing.type) score += 30
      const lo = listing.price_per_day_usd * 0.6
      const hi = listing.price_per_day_usd * 1.5
      if (c.price_per_day_usd >= lo && c.price_per_day_usd <= hi) score += 20
      return { listing: c, score }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map(({ listing }) => listing)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params
  const listing = await getListing(id)
  if (!listing) return { title: 'Bike not found', ...NOINDEX }

  const title = `${listing.brand} ${listing.model} Rental in Da Nang, $${listing.price_per_day_usd}/day`
  const description = [
    `Rent a ${listing.brand} ${listing.model} in ${listing.district_label}, Da Nang from $${listing.price_per_day_usd} a day`,
    listing.price_per_month_usd ? ` or $${listing.price_per_month_usd} a month` : '',
    `. ${typeLabel(listing.type)}${listing.engine_cc ? `, ${listing.engine_cc}cc` : ''}`,
    listing.helmet_included ? ', helmet included' : '',
    listing.delivery_available ? ', delivery available' : '',
    '.',
  ].join('')
  const cover = listing.images?.[listing.cover_image_index ?? 0]

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `/motorbike-rental/${id}`,
      siteName: SITE.name,
      locale: SITE.locale,
      images: [{ url: cover ?? OG_IMAGE }],
    },
    // Thin until the spec sheet is filled in; see lib/indexing.ts.
    ...(isMotorbikeIndexable(listing) ? {} : NOINDEX),
    alternates: { canonical: `/motorbike-rental/${id}` },
  }
}

export default async function MotorbikeDetailPage({ params }: Props) {
  const { id } = await params
  const listing = await getListing(id)
  if (!listing) notFound()

  const [similar] = await Promise.all([getSimilar(listing)])

  const isNew = Date.now() - new Date(listing.created_at).getTime() < 7 * 86400_000

  // Google requires absolute URLs in structured data; listing.images may hold
  // either a site-relative path or an already-absolute storage URL.
  const images = (listing.images ?? []).map((src) =>
    /^https?:\/\//i.test(src) ? src : absoluteUrl(src)
  )

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: listing.title,
    description: `${typeLabel(listing.type)} for rent in ${listing.district_label}, Da Nang`,
    brand: { '@type': 'Brand', name: listing.brand },
    offers: {
      '@type': 'Offer',
      price: listing.price_per_day_usd,
      priceCurrency: 'USD',
      priceSpecification: {
        '@type': 'UnitPriceSpecification',
        price: listing.price_per_day_usd,
        priceCurrency: 'USD',
        unitText: 'DAY',
      },
      availability: 'https://schema.org/InStock',
      seller: orgRef(),
      url: absoluteUrl(`/motorbike-rental/${listing.id}`),
    },
    ...(images.length ? { image: images } : {}),
    url: absoluteUrl(`/motorbike-rental/${listing.id}`),
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen bg-white pb-24 lg:pb-0">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">

          <Breadcrumbs
            className="mb-5"
            items={[
              { name: 'Home', path: '/' },
              { name: 'Motorbike Rental', path: '/motorbike-rental' },
              { name: `${listing.brand} ${listing.model}`, path: `/motorbike-rental/${listing.id}` },
            ]}
          />

          {/* Gallery */}
          <div className="mb-6">
            <ImageGallery
              images={listing.images ?? []}
              videoUrl={listing.video_url}
              alt={listing.title}
            />
          </div>

          {/* 2-column layout */}
          <div className="flex flex-col lg:flex-row gap-8">

            {/* Left: main content */}
            <div className="flex-1 min-w-0 space-y-8">
              {/* Title block */}
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-3">
                  <span className="inline-flex items-center rounded-md bg-[#F1EEE6] px-2 py-1 text-xs font-bold text-[#3B4A55]">
                    {typeLabel(listing.type)}
                  </span>
                  {listing.featured && (
                    <span className="inline-flex items-center gap-1 rounded-md bg-[#F5A623] px-2 py-1 text-xs font-bold text-[#3D2600]">
                      <StarIcon size={13} filled /> Featured
                    </span>
                  )}
                  {isNew && (
                    <span className="inline-flex items-center rounded-md bg-[#0A3A5C] px-2 py-1 text-xs font-bold text-white">
                      New this week
                    </span>
                  )}
                </div>

                <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">{listing.title}</h1>

                <div className="flex items-center gap-1.5 text-sm text-gray-500">
                  <PinIcon size={14} className="text-[#1D9E75]" />
                  <span>Pickup: {listing.district_label}</span>
                  {listing.engine_cc && <><span className="text-gray-300">·</span><span>{listing.engine_cc}cc</span></>}
                  {listing.year_made && <><span className="text-gray-300">·</span><span>{listing.year_made}</span></>}
                </div>
              </div>

              <Section title="Bike specs">
                <MotorbikeSpecs listing={listing} />
              </Section>

              <Section title="Equipment & extras">
                <MotorbikeEquipment listing={listing} />
              </Section>

              {/* Delivery info */}
              {listing.delivery_available && (
                <Section title="Delivery">
                  <p className="flex gap-3 rounded-xl bg-[#E1F5EE] p-4 text-[15px] text-[#085041]">
                    <DeliveryIcon size={20} className="mt-0.5 flex-none text-[#0F6E56]" />
                    <span>
                      {listing.delivery_fee_usd
                        ? `Delivered to your door for $${listing.delivery_fee_usd}.`
                        : 'Free delivery to your door.'}
                      {' '}Tell us where and when, and we arrange the drop-off.
                    </span>
                  </p>
                </Section>
              )}

              {/* Notes */}
              {listing.notes && (
                <Section title="Owner notes">
                  <div className="flex gap-3 bg-gray-50 border border-[#E5E7EB] rounded-xl p-4">
                    <InfoIcon size={16} className="text-gray-400 flex-none mt-0.5" />
                    <p className="text-sm text-gray-600">{listing.notes}</p>
                  </div>
                </Section>
              )}

              {/* Pickup area */}
              <Section title="Pickup area">
                <div className="border border-[#E5E7EB] rounded-xl p-4 bg-gray-50 text-sm text-gray-600">
                  <p className="mb-1 flex items-center gap-1.5 font-bold text-[#0E1E2B]"><PinIcon size={16} className="text-[#0F6E56]" /> {listing.district_label}</p>
                  <p className="text-xs text-gray-400">Exact pickup address confirmed after booking.</p>
                </div>
              </Section>

              <RelatedLinks title="Before you ride" links={HUB_LINKS.motorbike} />

              {/* Similar bikes */}
              {similar.length > 0 && (
                <section className="mt-8 pt-8 border-t border-[#E5E7EB]">
                  <h2 className="text-base font-semibold text-gray-900 mb-1">Similar bikes</h2>
                  <p className="text-xs text-gray-400 mb-5">You might also like</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {similar.map(b => <MotorbikeCard key={b.id} listing={b} />)}
                  </div>
                </section>
              )}
            </div>

            {/* Right: sticky pricing */}
            <div className="hidden lg:block w-[320px] flex-none">
              <MotorbikePricing listing={listing} />
            </div>
          </div>
        </div>
      </div>

      <MotorbikeStickyBar
        listingId={listing.id}
        listingTitle={listing.title}
        pricePerDay={listing.price_per_day_usd}
        deliveryAvailable={listing.delivery_available}
        deliveryFeeUsd={listing.delivery_fee_usd}
      />
    </>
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
