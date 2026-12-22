import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { AlertIcon, ChevronRightIcon, PinIcon, StarIcon, StorefrontIcon, VerifiedIcon } from '@/components/icons'
import { ImageGallery } from '@/components/rentals/ImageGallery'
import { BusinessAttributes, BusinessContact } from '@/components/directory/BusinessAttributes'
import { BusinessCard } from '@/components/directory/BusinessCard'
import { getBusinessBySlug, getBusinessSitemapRows, getListingSource, getRelatedBusinesses } from '@/lib/directory'
import {
  getCategory, verificationState, VERIFICATION_VALID_MONTHS,
  englishLabel,
} from '@/types/directory'
import { JsonLd } from '@/components/JsonLd'
import { absoluteUrl, breadcrumbLd, OG_IMAGE, SITE } from '@/lib/seo'
import { isBusinessIndexable, NOINDEX } from '@/lib/indexing'
import { DIRECTORY_LINKS } from '@/lib/internal-links'
import { RelatedLinks } from '@/components/RelatedLinks'
import { ButtonLink } from '@/components/ui/Button'

interface Props {
  params: Promise<{ category: string; slug: string }>
}

export const revalidate = 3600

/**
 * Prerender every published business. `revalidate` alone did nothing here: in
 * this Next version a dynamic segment is ISR-cached only with
 * generateStaticParams, so the page rendered per request (~1.5s to first byte).
 * A business published later renders on its first visit and is then cached.
 */
export async function generateStaticParams() {
  const rows = await getBusinessSitemapRows()
  return rows.map((b) => ({ category: b.category, slug: b.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category, slug } = await params
  const business = await getBusinessBySlug(slug)
  if (!business || business.category !== category) {
    return { title: 'Not found', ...NOINDEX }
  }

  const config = getCategory(business.category)
  const title = `${business.name} — ${business.district_label}, Da Nang`
  // The short line alone is 30-90 characters; the longer notes make a full snippet.
  const summary = [business.short_description, business.description].filter(Boolean).join(' ').replace(/\s+/g, ' ')
  const description = summary
    ? summary.length > 155 ? `${summary.slice(0, 152).replace(/\s+\S*$/, '')}…` : summary
    : `${config?.label ?? 'Business'} in ${business.district_label}, Da Nang.${
      englishLabel(business.english_level) ? ` ${englishLabel(business.english_level)}.` : ''
    }`
  const cover = business.images?.[business.cover_image_index ?? 0]

  return {
    title,
    description,
    alternates: { canonical: `/directory/${business.category}/${business.slug}` },
    openGraph: {
      type: 'website',
      title,
      description,
      url: `/directory/${business.category}/${business.slug}`,
      siteName: SITE.name,
      locale: SITE.locale,
      images: cover ? [{ url: cover }] : [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description },
    ...(isBusinessIndexable(business) ? {} : NOINDEX),
  }
}

export default async function BusinessDetailPage({ params }: Props) {
  const { category, slug } = await params
  const business = await getBusinessBySlug(slug)
  // A slug is unique on its own, so a mismatched category means the URL was
  // hand-edited or an old link survived a recategorisation. 404 rather than
  // serving the same record under two paths.
  if (!business || business.category !== category) notFound()

  const config = getCategory(business.category)
  const verification = verificationState(business)
  const [related, source] = await Promise.all([getRelatedBusinesses(business), getListingSource(business.id)])
  const fromOwner = source === 'owner'

  const images = (business.images ?? []).map((src) =>
    /^https?:\/\//i.test(src) ? src : absoluteUrl(src)
  )
  const url = absoluteUrl(`/directory/${business.category}/${business.slug}`)

  // Every page of the business's own that we know about, so a search engine
  // can tie this entry to the real thing rather than treating it as a
  // separate business with the same name.
  const sameAs = [business.website, business.facebook].filter(
    (u): u is string => Boolean(u) && /^https?:\/\//i.test(u!)
  )

  return (
    <div className="min-h-screen bg-white">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Directory', path: '/directory' },
            { name: config?.label ?? 'Category', path: `/directory/${business.category}` },
            { name: business.name, path: `/directory/${business.category}/${business.slug}` },
          ]),
          {
            '@type': config?.schemaType ?? 'LocalBusiness',
            '@id': `${url}#business`,
            name: business.name,
            url,
            // The layout puts a site-wide LocalBusiness for Expats Da Nang on
            // every page. On a directory entry that leaves two business nodes
            // competing to be what the page is about, so say outright that
            // this one is.
            mainEntityOfPage: { '@type': 'WebPage', '@id': url },
            ...(business.short_description ? { description: business.short_description } : {}),
            ...(images.length ? { image: images } : {}),
            ...(business.phone ? { telephone: business.phone } : {}),
            ...(business.email ? { email: business.email } : {}),
            ...(sameAs.length ? { sameAs } : {}),
            ...(business.maps_url ? { hasMap: business.maps_url } : {}),
            ...(business.opening_hours_spec?.length
              ? { openingHours: business.opening_hours_spec }
              : {}),
            ...(business.price_level ? { priceRange: '$'.repeat(business.price_level) } : {}),
            address: {
              '@type': 'PostalAddress',
              ...(business.address ? { streetAddress: business.address } : {}),
              addressLocality: business.district_label,
              addressRegion: 'Da Nang',
              addressCountry: 'VN',
            },
            ...(business.lat && business.lng
              ? {
                  geo: {
                    '@type': 'GeoCoordinates',
                    latitude: business.lat,
                    longitude: business.lng,
                  },
                }
              : {}),
            areaServed: { '@type': 'City', name: 'Da Nang' },
          },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5">
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-5 flex-wrap">
          <Link href="/" className="hover:text-gray-600">Home</Link>
          <ChevronRightIcon size={12} />
          <Link href="/directory" className="hover:text-gray-600">Directory</Link>
          <ChevronRightIcon size={12} />
          <Link href={`/directory/${business.category}`} className="hover:text-gray-600">
            {config?.label}
          </Link>
          <ChevronRightIcon size={12} />
          <span className="text-gray-600 line-clamp-1">{business.name}</span>
        </nav>

        {images.length > 0 && (
          <div className="mb-6">
            <ImageGallery
              images={business.images ?? []}
              alt={business.name}
            />
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1 min-w-0 space-y-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <Link
                  href={`/directory/${business.category}`}
                  className="inline-flex items-center rounded-md bg-[#F1EEE6] px-2 py-1 text-xs font-bold text-[#3B4A55] hover:bg-[#E6E1D5] transition-colors"
                >
                  {config?.label}
                </Link>
                {verification.current && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#E1F5EE] px-2 py-1 text-xs font-bold text-[#0B5C48]">
                    <VerifiedIcon size={13} /> Verified {verification.label}
                  </span>
                )}
                {business.featured && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-[#F5A623] px-2 py-1 text-xs font-bold text-[#3D2600]">
                    <StarIcon size={13} filled /> Featured
                  </span>
                )}
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                {business.name}
              </h1>

              <div className="flex items-center gap-1.5 text-sm text-gray-500">
                <PinIcon size={14} className="text-[#1D9E75]" />
                <span>{business.district_label}, Da Nang</span>
              </div>

              {business.short_description && (
                <p className="text-gray-600 leading-relaxed mt-4">{business.short_description}</p>
              )}
            </div>

            {/* Stale verification is stated rather than hidden: a listing whose
                check has aged out is still useful, but the reader should know
                which parts of it may have moved on. */}
            {/* A paid listing must not read as one we checked. Once the team has
                verified it, the badge speaks for itself and this note goes. */}
            {fromOwner && !verification.current && (
              <div className="flex gap-3 bg-gray-50 border border-[#E5E7EB] rounded-xl p-4">
                <StorefrontIcon size={16} className="text-gray-500 flex-none mt-0.5" />
                <p className="text-sm text-gray-600">
                  Listed by the business. The details below come from the owner and have not been
                  checked by our team yet.
                </p>
              </div>
            )}

            {verification.stale && (
              <div className="flex gap-3 bg-amber-50 border border-amber-200 rounded-xl p-4">
                <AlertIcon size={16} className="text-amber-500 flex-none mt-0.5" />
                <p className="text-sm text-amber-800">
                  Last checked {verification.label}. Anything older than{' '}
                  {VERIFICATION_VALID_MONTHS} months loses its badge until we visit again,
                  so treat the details below as a starting point and confirm on the phone.
                </p>
              </div>
            )}

            <section>
              <h2 className="text-base font-semibold text-gray-900 mb-4">
                What expats need to know
              </h2>
              <BusinessAttributes business={business} />
            </section>

            {business.description && (
              <section>
                <h2 className="text-base font-semibold text-gray-900 mb-3">
                  {fromOwner ? 'About this business' : 'Our notes'}
                </h2>
                <div className="text-sm text-gray-600 leading-relaxed whitespace-pre-line">
                  {business.description}
                </div>
              </section>
            )}

            {business.good_for && business.good_for.length > 0 && (
              <section>
                <h2 className="text-base font-semibold text-gray-900 mb-3">Good for</h2>
                <div className="flex flex-wrap gap-2">
                  {business.good_for.map((tag) => (
                    <span
                      key={tag}
                      className="text-xs px-3 py-1 rounded-full bg-gray-100 text-gray-600"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </section>
            )}

            {business.verified_note && (
              <section>
                <h2 className="text-base font-semibold text-gray-900 mb-3">
                  From the verification visit
                </h2>
                <div className="border border-[#E5E7EB] bg-gray-50 rounded-xl p-4 text-sm text-gray-600">
                  {business.verified_note}
                </div>
              </section>
            )}

            <RelatedLinks title="Useful for this" links={DIRECTORY_LINKS[business.category]} />

            {related.length > 0 && (
              <section className="mt-8 pt-8 border-t border-[#E5E7EB]">
                <h2 className="text-base font-semibold text-gray-900 mb-1">
                  Other {config?.noun} in the directory
                </h2>
                <p className="text-xs text-gray-400 mb-5">Nearby first</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {related.map((b) => (
                    <BusinessCard key={b.id} business={b} />
                  ))}
                </div>
              </section>
            )}
          </div>

          <aside className="w-full lg:w-[320px] flex-none space-y-4">
            <BusinessContact business={business} />

            <div className="border border-[#E5E7EB] rounded-2xl p-4 bg-gray-50">
              <p className="text-sm font-semibold text-gray-800 mb-1">
                Something out of date?
              </p>
              <p className="text-xs text-gray-500 mb-3">
                Prices, hours and staff change. Tell us and we will re-check this listing.
              </p>
              <ButtonLink href="/get-help" variant="secondary" size="sm" block>
                Report a change
              </ButtonLink>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
