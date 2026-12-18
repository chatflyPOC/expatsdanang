import Link from 'next/link'
import { ArrowRightIcon, ChevronRightIcon, ClockIcon } from '@/components/icons'
import { GuideMeta, CATEGORY_COLORS, relatedGuides } from '@/lib/guides'
import { getService } from '@/lib/services'
import { ReadingProgress } from '@/components/guide/ReadingProgress'
import { JsonLd } from '@/components/JsonLd'
import { articleLd, breadcrumbLd } from '@/lib/seo'
import { GUIDE_HERO_MAP } from '@/components/art/DanangScene'
import { GuideRating } from '@/components/guide/GuideRating'
import { GuideVideos } from '@/components/videos/GuideVideos'
import { createPublicClient } from '@/lib/supabase/server'
import { getLiveGuides } from '@/lib/guides-server'
import { WHATSAPP_NUMBER } from '@/lib/contact'

interface GuideLayoutProps {
  meta: GuideMeta
  /** Optional pre-visit / quick checklist shown in the sidebar */
  checklist?: { title: string; items: string[] }
  /** Optional extra sidebar content (e.g. a calculator) rendered above related guides */
  sidebarExtra?: React.ReactNode
  children: React.ReactNode
}

// Read with the publishable key, not the cookie client: touching cookies() made
// every guide render per request (1.5–4.5s to first byte, uncacheable), and
// Search Console left the guides "Discovered – currently not indexed".
async function fetchRating(slug: string) {
  try {
    const { data } = await createPublicClient()
      .from('guide_rating_aggregates')
      .select('rating_value, review_count')
      .eq('guide_slug', slug)
      .single()
    if (!data) return null
    return { ratingValue: Number(data.rating_value), reviewCount: Number(data.review_count) }
  } catch {
    return null
  }
}

export async function GuideLayout({ meta, checklist, sidebarExtra, children }: GuideLayoutProps) {
  const wa = WHATSAPP_NUMBER
  const service = meta.service ? getService(meta.service) : undefined
  const HeroArt = GUIDE_HERO_MAP[meta.slug]
  const [rating, live] = await Promise.all([fetchRating(meta.slug), getLiveGuides()])
  const related = relatedGuides(meta.slug, live)
  const reviewedLabel = meta.reviewedAt
    ? new Date(meta.reviewedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : null

  return (
    <>
      <JsonLd
        data={[
          articleLd(meta, rating),
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Guides', path: '/guides' },
            { name: meta.title, path: `/guides/${meta.slug}` },
          ]),
        ]}
      />
      <ReadingProgress />
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-8">
          <Link href="/" className="hover:text-gray-700">Home</Link>
          <ChevronRightIcon size={12} />
          <Link href="/guides" className="hover:text-gray-700">Guides</Link>
          <ChevronRightIcon size={12} />
          <span className="text-gray-700">{meta.category}</span>
        </nav>

        {/* Hero illustration — full width above the two-column grid */}
        {HeroArt && (
          <div className="w-full rounded-2xl overflow-hidden mb-10 shadow-sm">
            <HeroArt className="w-full h-auto" />
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_290px] gap-12">
          {/* Main content */}
          <article className="min-w-0">
            <div className="mb-8">
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${CATEGORY_COLORS[meta.category]}`}>
                {meta.category}
              </span>
              <h1 className="text-3xl font-semibold text-gray-900 leading-snug mt-4 mb-3">{meta.title}</h1>
              <div className="flex items-center gap-4 text-sm text-gray-400 flex-wrap">
                <span className="flex items-center gap-1"><ClockIcon size={13} /> {meta.readTime}</span>
                {meta.updated && <span>Updated {meta.updated}</span>}
                {reviewedLabel && <span>Reviewed {reviewedLabel}</span>}
              </div>

              {/* Byline — mirrors the author card on the database-backed guides */}
              {meta.author && (
                <div className="flex items-start gap-3 mt-6 pt-6 border-t border-[#E5E7EB]">
                  <div className="w-10 h-10 rounded-full bg-[#1D9E75] flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                    {meta.author.name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{meta.author.name}</p>
                    {meta.author.title && <p className="text-xs text-[#1D9E75]">{meta.author.title}</p>}
                    {meta.author.bio && (
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">{meta.author.bio}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
            {children}

            <GuideVideos guideSlug={meta.slug} />

            {/* Sources */}
            {meta.sources && meta.sources.length > 0 && (
              <div className="mt-10 pt-6 border-t border-[#E5E7EB]">
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">
                  Sources &amp; references
                </p>
                <ul className="space-y-1.5">
                  {meta.sources.map((s, i) => (
                    <li key={s.url} className="flex items-start gap-2 text-sm">
                      <span className="text-gray-300 flex-shrink-0 mt-0.5">[{i + 1}]</span>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[#1AA5D8] hover:underline"
                      >
                        {s.title || s.url}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <GuideRating
              slug={meta.slug}
              initialRating={rating?.ratingValue ?? null}
              initialCount={rating?.reviewCount ?? 0}
            />
          </article>

          {/* Sidebar */}
          <aside className="space-y-5 lg:sticky lg:top-24 lg:self-start">
            {/* Help CTA */}
            <div className="bg-[#E1F5EE] rounded-xl p-6">
              <p className="font-semibold text-[#085041] mb-1">Want us to handle this?</p>
              <p className="text-sm text-[#0F6E56] leading-relaxed mb-5">
                Skip the trial and error. We&apos;ll guide you through it or do it for you end-to-end.
              </p>
              {service && (
                <Link
                  href={service.hubPath ?? `/services/${service.slug}`}
                  className="block text-center text-sm font-medium bg-[#1D9E75] text-white px-4 py-2.5 rounded-full hover:bg-[#0F6E56] transition-colors mb-3"
                >
                  See {service.title.toLowerCase()} service
                </Link>
              )}
              <a
                href={`https://wa.me/${wa}?text=Hi!+I+have+a+question+after+reading+your+guide.`}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-center text-sm font-medium border border-[#5DCAA5] text-[#085041] px-4 py-2.5 rounded-full hover:bg-[#d1efe3] transition-colors"
              >
                Ask on WhatsApp
              </a>
            </div>

            {checklist && (
              <div className="border border-[#E5E7EB] rounded-xl p-6">
                <p className="text-sm font-semibold text-gray-900 mb-4">{checklist.title}</p>
                <ul className="space-y-2.5">
                  {checklist.items.map((item) => (
                    <li key={item} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="w-4 h-4 mt-0.5 rounded border border-[#D1D5DB] flex-shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {sidebarExtra}

            {/* Related guides */}
            <div className="border border-[#E5E7EB] rounded-xl p-6">
              <p className="text-sm font-semibold text-gray-900 mb-4">Related guides</p>
              <div className="space-y-3">
                {related.map((g) => (
                  <Link
                    key={g.slug}
                    href={`/guides/${g.slug}`}
                    className="flex items-center justify-between gap-2 text-sm text-gray-600 hover:text-[#1D9E75] group"
                  >
                    <span className="leading-snug">{g.title}</span>
                    <ArrowRightIcon size={13} className="flex-shrink-0 text-gray-300 group-hover:text-[#1D9E75]" />
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}

/** Builds FAQ JSON-LD for SEO rich results. */
export function FaqJsonLd({ items }: { items: { q: string; a: string }[] }) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map(({ q, a }) => ({
      '@type': 'Question',
      name: q,
      acceptedAnswer: { '@type': 'Answer', text: a },
    })),
  }
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
}
