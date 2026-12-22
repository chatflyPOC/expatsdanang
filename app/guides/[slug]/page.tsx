import { cache } from 'react'
import { notFound } from 'next/navigation'
import { createPublicClient } from '@/lib/supabase/server'
import { STATIC_GUIDE_SLUGS } from '@/lib/guides'
import type { Metadata } from 'next'
import Link from 'next/link'
import { AuthorByline } from '@/components/AuthorByline'
import { markLinksSponsored } from '@/lib/tiptap-render'
import { GuideVideos } from '@/components/videos/GuideVideos'
import { CheckIcon } from '@/components/icons'
import { whatsappHrefAbout } from '@/lib/contact'
import { absoluteUrl, OG_IMAGE, orgRef, personRef, SITE } from '@/lib/seo'
import { findAuthorByName, RESPONSIBLE_EDITOR } from '@/lib/authors'
import { getLiveGuides, getPublishedGuideRows } from '@/lib/guides-server'
import type { GuideCategory } from '@/lib/guides'
import { guidesRelatedTo, pagesRelatedToGuide } from '@/lib/internal-links'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RelatedLinksList } from '@/components/RelatedLinks'
import { ResponsibleEditor } from '@/components/ResponsibleEditor'

type FaqItem = { q: string; a: string }
type Source  = { title: string; url: string }

type Guide = {
  id: string; slug: string; title: string; excerpt: string; category: string
  content_html: string; meta_title: string; meta_description: string
  focus_keyword: string; og_image_url: string; read_time: string
  status: string; published_at: string | null; updated_at: string
  author_name: string; author_title: string; author_bio: string; author_avatar_url: string
  reviewed_at: string | null
  key_takeaways: string[]; faqs: FaqItem[]; sources: Source[]
  sponsored: boolean | null; sponsor_name: string | null; sponsor_url: string | null
}

type Props = { params: Promise<{ slug: string }> }

/**
 * Prerender every published database guide; one published later renders on its
 * first visit and is then cached. Without this a dynamic segment is never ISR-
 * cached in this Next version, whatever `revalidate` says (the hourly ceiling
 * comes from app/guides/layout.tsx). Static guide folders take precedence over
 * this route, so their slugs are skipped.
 */
export async function generateStaticParams() {
  const rows = await getPublishedGuideRows()
  return rows.filter((r) => !STATIC_GUIDE_SLUGS.has(r.slug)).map((r) => ({ slug: r.slug }))
}

/**
 * Publishable-key client, not the cookie one: cookies() forced a per-request
 * render of every guide. RLS returns published rows only, which is all this reads.
 */
const getGuide = cache(async (slug: string): Promise<Guide | null> => {
  const { data } = await createPublicClient()
    .from('guides').select('*').eq('slug', slug).eq('status', 'published').single()
  return data as Guide | null
})

// Extract H2 headings for Table of Contents
function extractToc(html: string): { id: string; label: string }[] {
  const matches = [...html.matchAll(/<h2[^>]*>(.*?)<\/h2>/gi)]
  return matches.map((m, i) => ({
    id: `section-${i + 1}`,
    label: m[1].replace(/<[^>]*>/g, ''),
  }))
}

// Inject id attributes into H2 tags for anchor links
function injectHeadingIds(html: string): string {
  let i = 0
  return html.replace(/<h2([^>]*)>/gi, (_, attrs) => `<h2 id="section-${++i}"${attrs}>`)
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const guide = await getGuide(slug)
  if (!guide) return {}
  return {
    title: guide.meta_title || guide.title,
    description: guide.meta_description || guide.excerpt,
    authors: guide.author_name ? [{ name: guide.author_name }] : undefined,
    alternates: { canonical: `/guides/${slug}` },
    openGraph: {
      title: guide.meta_title || guide.title,
      description: guide.meta_description || guide.excerpt,
      type: 'article',
      url: `/guides/${slug}`,
      siteName: SITE.name,
      locale: SITE.locale,
      images: guide.og_image_url ? [{ url: guide.og_image_url }] : [{ url: OG_IMAGE, width: 1200, height: 630, alt: guide.title }],
      publishedTime: guide.published_at ?? undefined,
      modifiedTime: guide.updated_at,
    },
  }
}

export default async function DynamicGuidePage({ params }: Props) {
  const { slug } = await params
  const guide = await getGuide(slug)
  if (!guide) notFound()

  const toc = extractToc(guide.content_html)
  // Paid guides: every link is a paid link, whatever the editor stored.
  const sponsored = !!guide.sponsored
  const contentWithIds = injectHeadingIds(sponsored ? markLinksSponsored(guide.content_html) : guide.content_html)
  const reviewedDate = guide.reviewed_at
    ? new Date(guide.reviewed_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : null
  const updatedDate = new Date(guide.updated_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const profile = findAuthorByName(guide.author_name)
  const related = guidesRelatedTo({ slug, category: guide.category as GuideCategory }, await getLiveGuides())

  // Schema.org Article + Author + FAQ
  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: guide.title,
    description: guide.excerpt,
    datePublished: guide.published_at,
    dateModified: guide.updated_at,
    dateReviewed: guide.reviewed_at ?? undefined,
    // A team byline ("Expats Da Nang Team") is the organisation, not a person.
    author: profile && !sponsored ? personRef(profile) : guide.author_name && sponsored ? {
      '@type': 'Person',
      name: guide.author_name,
      jobTitle: guide.author_title || undefined,
      description: guide.author_bio || undefined,
      // A sponsored author works for the sponsor, not for us.
      worksFor: guide.sponsor_name
        ? { '@type': 'Organization', name: guide.sponsor_name, url: guide.sponsor_url || undefined }
        : undefined,
    } : orgRef(),
    ...(sponsored ? {} : { editor: personRef(RESPONSIBLE_EDITOR) }),
    publisher: orgRef(),
    inLanguage: 'en',
    articleSection: guide.category,
    // The served origin (www), like the canonical: the apex only redirects.
    mainEntityOfPage: { '@type': 'WebPage', '@id': `${SITE.url}/guides/${slug}` },
    image: guide.og_image_url || absoluteUrl(OG_IMAGE),
  }

  const faqSchema = guide.faqs?.length >= 2 ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: guide.faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  } : null

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(articleSchema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <Breadcrumbs
          className="mb-8"
          items={[
            { name: 'Home', path: '/' },
            { name: 'Guides', path: '/guides' },
            { name: guide.title, path: `/guides/${slug}` },
          ]}
        />

        <div className="lg:grid lg:grid-cols-[1fr_260px] lg:gap-14">
          {/* ── Main content ── */}
          <article>
            {/* Category + meta row */}
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <span className="text-xs font-semibold uppercase tracking-widest text-[#1D9E75]">{guide.category}</span>
              {guide.read_time && <span className="text-xs text-gray-400">{guide.read_time}</span>}
              {reviewedDate && (
                <span className="text-xs text-gray-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#1D9E75] inline-block" />
                  Reviewed {reviewedDate}
                </span>
              )}
              {!reviewedDate && (
                <span className="text-xs text-gray-400">Updated {updatedDate}</span>
              )}
            </div>

            <h1 className="text-3xl sm:text-4xl font-bold text-[#0A3A5C] mb-6 leading-tight">{guide.title}</h1>

            {sponsored && (
              <div className="flex gap-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3 mb-6 text-sm text-amber-900">
                <span className="text-[10px] font-bold uppercase tracking-widest bg-amber-200/70 text-amber-900 px-2 py-0.5 rounded h-fit">Sponsored</span>
                <p>
                  Paid content written by{' '}
                  {guide.sponsor_url ? (
                    <a href={guide.sponsor_url} target="_blank" rel="sponsored noopener noreferrer" className="font-semibold underline">
                      {guide.sponsor_name}
                    </a>
                  ) : (
                    <strong>{guide.sponsor_name}</strong>
                  )}
                  . Expats Da Nang published it but did not write it.{' '}
                  <Link href="/advertise" className="underline">About sponsored guides</Link>
                </p>
              </div>
            )}

            {/* Author byline (top) */}
            <AuthorByline
              author_name={guide.author_name}
              author_title={guide.author_title}
              author_bio={guide.author_bio}
              author_avatar_url={guide.author_avatar_url}
              published_at={guide.published_at}
              position="top"
            />

            {/* Excerpt lead */}
            {guide.excerpt && (
              <p className="text-lg text-gray-600 leading-relaxed mb-8 pb-8 border-b border-[#E5E7EB]">{guide.excerpt}</p>
            )}

            {/* Key Takeaways */}
            {guide.key_takeaways?.length > 0 && (
              <div className="bg-[#f0fdf9] border border-[#1D9E75]/20 rounded-xl p-5 mb-8">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#1D9E75] mb-3">Key takeaways</p>
                <ul className="space-y-2">
                  {guide.key_takeaways.map((t, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                      <span className="size-4 rounded-[4px] bg-[#0F6E56] text-white flex items-center justify-center flex-shrink-0 mt-0.5"><CheckIcon size={12} strokeWidth={2.75} /></span>
                      {t}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Rich text content */}
            <div className="ProseMirror" dangerouslySetInnerHTML={{ __html: contentWithIds }} />

            {/* Sponsored guides are the advertiser's page; editorial videos stay off them. */}
            {!sponsored && <GuideVideos guideSlug={guide.slug} />}

            {/* FAQ accordion */}
            {guide.faqs?.length > 0 && (
              <div className="mt-12 pt-8 border-t border-[#E5E7EB]">
                <h2 className="text-2xl font-bold text-[#0A3A5C] mb-6">Frequently asked questions</h2>
                <div className="space-y-3">
                  {guide.faqs.map((faq, i) => (
                    <details key={i} className="group border border-[#E5E7EB] rounded-xl overflow-hidden">
                      <summary className="flex items-center justify-between px-5 py-4 cursor-pointer font-medium text-gray-900 list-none hover:bg-gray-50">
                        {faq.q}
                        <svg className="w-4 h-4 text-gray-400 flex-shrink-0 ml-3 transition-transform group-open:rotate-180" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                        </svg>
                      </summary>
                      <div className="px-5 pb-4 text-gray-600 text-sm leading-relaxed border-t border-[#F3F4F6] pt-3">
                        {faq.a}
                      </div>
                    </details>
                  ))}
                </div>
              </div>
            )}

            {/* Sources */}
            {guide.sources?.length > 0 && (
              <div className="mt-10 pt-6 border-t border-[#E5E7EB]">
                <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Sources & references</p>
                <ul className="space-y-1.5">
                  {guide.sources.map((s, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <span className="text-gray-300 flex-shrink-0 mt-0.5">[{i + 1}]</span>
                      <a href={s.url} target="_blank" rel="noopener noreferrer"
                        className="text-[#1AA5D8] hover:underline">{s.title || s.url}</a>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Author byline (bottom) */}
            <AuthorByline
              author_name={guide.author_name}
              author_title={guide.author_title}
              author_bio={guide.author_bio}
              author_avatar_url={guide.author_avatar_url}
              position="bottom"
            />

            {/* A sponsored guide is the advertiser's words, so our editor does not sign it. */}
            {!sponsored && (
              <>
                <RelatedLinksList className="mt-10" title="Next steps" items={pagesRelatedToGuide(guide)} />
                <ResponsibleEditor className="mt-10" />
              </>
            )}
          </article>

          {/* ── Sidebar ── */}
          <aside className="mt-12 lg:mt-0">
            <div className="sticky top-24 space-y-5">

              {/* Table of Contents */}
              {toc.length > 1 && (
                <div className="bg-white border border-[#E5E7EB] rounded-xl p-5">
                  <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">In this guide</p>
                  <nav className="space-y-1">
                    {toc.map(item => (
                      <a key={item.id} href={`#${item.id}`}
                        className="block text-sm text-gray-600 hover:text-[#1D9E75] py-1 border-l-2 border-transparent hover:border-[#1D9E75] pl-3 transition-colors leading-snug">
                        {item.label}
                      </a>
                    ))}
                  </nav>
                </div>
              )}

              {related.length > 0 && (
                <nav aria-label="Related guides" className="bg-white border border-[#E5E7EB] rounded-xl p-5">
                  <p className="text-sm font-semibold text-gray-900 mb-3">Related guides</p>
                  <ul className="space-y-3">
                    {related.map((g) => (
                      <li key={g.slug}>
                        <Link href={`/guides/${g.slug}`} className="block text-sm leading-snug text-gray-600 hover:text-[#0F6E56]">{g.title}</Link>
                      </li>
                    ))}
                  </ul>
                </nav>
              )}

              {/* CTA */}
              <div className="bg-[#0A3A5C] rounded-2xl p-6 text-white">
                <p className="text-xs font-semibold uppercase tracking-widest text-[#1AA5D8] mb-3">Need help?</p>
                <p className="font-semibold text-lg leading-snug mb-2">Talk to someone who actually lives here</p>
                <p className="text-sm text-[#A8D4F0] mb-5">We handle everything from airport to apartment.</p>
                <Link href="/get-help"
                  className="block text-center bg-[#1D9E75] text-white font-medium px-4 py-2.5 rounded-full hover:bg-[#0F6E56] transition-colors text-sm">
                  Get help →
                </Link>
                <a
                  href={whatsappHrefAbout(guide.title)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-3 block text-center border border-white/40 text-white font-medium px-4 py-2.5 rounded-full hover:bg-white/10 transition-colors text-sm"
                >
                  Ask on WhatsApp
                </a>
              </div>

              <Link href="/guides" className="flex items-center gap-2 text-sm text-gray-400 hover:text-[#1D9E75] transition-colors">
                ← All guides
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}
