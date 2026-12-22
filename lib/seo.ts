import type { Metadata } from 'next'
import { GuideMeta, getGuide } from './guides'
import { COMPANY } from './company'
import { authorPath, RESPONSIBLE_EDITOR, type Author } from './authors'
import { ServiceConfig } from '@/types'

/**
 * The host we actually serve on. Vercel treats www as primary and 308s the
 * apex to it, so every canonical, og:url, sitemap <loc> and JSON-LD @id has to
 * agree with it — a canonical pointing at the apex resolves to a redirect back
 * to the page that declared it.
 */
const CANONICAL_ORIGIN = 'https://www.expatsdanang.com'

/**
 * Honours NEXT_PUBLIC_SITE_URL for local and preview hosts, but pins the
 * production origin so a stale dashboard value can't desynchronise canonicals
 * from the host that actually serves the response.
 */
function resolveSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim()
  if (!raw) return CANONICAL_ORIGIN
  try {
    const host = new URL(raw).hostname
    if (host === 'expatsdanang.com' || host.endsWith('.expatsdanang.com')) {
      return CANONICAL_ORIGIN
    }
    return raw.replace(/\/$/, '')
  } catch {
    return CANONICAL_ORIGIN
  }
}

/** Central site identity used across metadata + structured data. */
export const SITE = {
  name: 'Expats Da Nang',
  url: resolveSiteUrl(),
  description:
    'Airport pickup, housing, visas, bank accounts — everything expats need to settle in Da Nang, handled by people who actually live here.',
  locale: 'en_US',
  email: COMPANY.email,
  sameAs: [
    'https://www.facebook.com/expatsdanang',
    'https://www.instagram.com/expatsdanang',
  ],
}

/** Fallback used only when a guide's `updated` string can't be parsed. */
const DEFAULT_DATE = '2025-06-15'

const MONTHS = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
]

/**
 * Turns a guide's human `updated` label ("June 2026") into an ISO date for
 * structured data. Guides carry a display string rather than a timestamp, so
 * this keeps schema dates tracking the date shown on the page instead of a
 * hardcoded constant that never moves when content is edited.
 */
export function guideDateIso(value?: string): string {
  if (!value) return DEFAULT_DATE
  const match = value.trim().match(/^([A-Za-z]+)\s+(\d{4})$/)
  if (!match) return DEFAULT_DATE
  const month = MONTHS.indexOf(match[1].toLowerCase())
  if (month === -1) return DEFAULT_DATE
  return `${match[2]}-${String(month + 1).padStart(2, '0')}-01`
}

export function absoluteUrl(path = ''): string {
  if (!path) return SITE.url
  return `${SITE.url}${path.startsWith('/') ? '' : '/'}${path}`
}

/** PNG: social networks and Google do not render an SVG share image. */
export const OG_IMAGE = '/og.png'

const ORG_ID = `${SITE.url}/#organization`
const SITE_ID = `${SITE.url}/#website`
const LOGO_URL = absoluteUrl('/logo.png')
const OG_URL = absoluteUrl(OG_IMAGE)

// ── Structured data builders ──────────────────────────────────────────────

/** Stable node IDs, so every page describes the same entities by reference. */
export const orgRef = () => ({ '@id': ORG_ID })
export const siteRef = () => ({ '@id': SITE_ID })
export const personRef = (author: Author) => ({
  '@type': 'Person',
  '@id': `${absoluteUrl(authorPath(author))}#person`,
  name: author.name,
  url: absoluteUrl(authorPath(author)),
})

/** A named person on our team; the full record behind `personRef`. */
export function personLd(author: Author) {
  const sameAs = [author.social?.linkedin, author.social?.website, author.social?.twitter].filter(Boolean)
  return {
    ...personRef(author),
    jobTitle: author.title,
    description: author.bio,
    ...(author.avatar_url ? { image: absoluteUrl(author.avatar_url) } : {}),
    ...(author.topics?.length ? { knowsAbout: author.topics } : {}),
    ...(sameAs.length ? { sameAs } : {}),
    worksFor: orgRef(),
  }
}

export function organizationLd() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    legalName: COMPANY.legalName,
    taxID: COMPANY.taxId,
    url: SITE.url,
    email: COMPANY.email,
    telephone: COMPANY.phone,
    contactPoint: {
      '@type': 'ContactPoint',
      contactType: 'customer service',
      telephone: COMPANY.phone,
      email: COMPANY.email,
      availableLanguage: ['English', 'Vietnamese'],
    },
    logo: { '@type': 'ImageObject', url: LOGO_URL, width: 512, height: 512 },
    image: OG_URL,
    description: SITE.description,
    address: { '@type': 'PostalAddress', ...COMPANY.addressParts },
    areaServed: { '@type': 'City', name: 'Da Nang' },
    founder: personRef(RESPONSIBLE_EDITOR),
    publishingPrinciples: absoluteUrl('/editorial-policy'),
    sameAs: SITE.sameAs,
  }
}

/**
 * The same organisation, also typed as a local business, for the home and about
 * pages. It shares the organisation's @id: this used to be a second entity with
 * its own ID on every page, which described one company as two.
 */
export function localBusinessLd() {
  return { ...organizationLd(), '@type': ['Organization', 'LocalBusiness'], priceRange: '$' }
}

export function websiteLd() {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: SITE.url,
    name: SITE.name,
    description: SITE.description,
    publisher: { '@id': ORG_ID },
    inLanguage: 'en',
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE.url}/guides?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function breadcrumbLd(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  }
}

export interface AggregateRating {
  ratingValue: number
  reviewCount: number
}

export function articleLd(meta: GuideMeta, aggregateRating?: AggregateRating | null) {
  const url = absoluteUrl(`/guides/${meta.slug}`)
  return {
    '@type': 'BlogPosting',
    '@id': `${url}#article`,
    headline: meta.title,
    description: meta.excerpt,
    image: OG_URL,
    inLanguage: 'en',
    datePublished: guideDateIso(meta.published ?? meta.updated),
    dateModified: guideDateIso(meta.updated),
    // A named person is a stronger authorship signal than the organisation,
    // so use one whenever the guide supplies a byline.
    author: meta.author
      ? {
          '@type': 'Person',
          name: meta.author.name,
          ...(meta.author.title ? { jobTitle: meta.author.title } : {}),
          ...(meta.author.bio ? { description: meta.author.bio } : {}),
          worksFor: { '@id': ORG_ID },
        }
      : { '@id': ORG_ID },
    // Who answers for the content, which is not a claim of having written it.
    editor: personRef(RESPONSIBLE_EDITOR),
    publisher: { '@id': ORG_ID },
    ...(meta.reviewedAt ? { dateReviewed: meta.reviewedAt } : {}),
    ...(meta.sources && meta.sources.length > 0
      ? { citation: meta.sources.map((s) => ({ '@type': 'CreativeWork', name: s.title, url: s.url })) }
      : {}),
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    articleSection: meta.category,
    isAccessibleForFree: true,
    ...(aggregateRating && aggregateRating.reviewCount > 0
      ? {
          aggregateRating: {
            '@type': 'AggregateRating',
            ratingValue: aggregateRating.ratingValue.toFixed(1),
            reviewCount: aggregateRating.reviewCount,
            bestRating: '5',
            worstRating: '1',
          },
        }
      : {}),
  }
}

export function serviceLd(service: ServiceConfig) {
  const url = absoluteUrl(`/services/${service.slug}`)
  const priceMatch = service.price.match(/\$(\d+)/)
  return {
    '@type': 'Service',
    '@id': `${url}#service`,
    name: service.title,
    serviceType: service.title,
    description: service.description,
    url,
    areaServed: { '@type': 'City', name: 'Da Nang' },
    provider: orgRef(),
    ...(priceMatch
      ? {
          offers: {
            '@type': 'Offer',
            priceCurrency: 'USD',
            price: priceMatch[1],
            availability: 'https://schema.org/InStock',
            url,
          },
        }
      : {}),
  }
}

// ── Metadata helpers ──────────────────────────────────────────────────────

/** Builds complete, SEO-tuned metadata for a guide article. */
export function guideMetadata(
  slug: string,
  { title, description }: { title: string; description: string }
): Metadata {
  const g = getGuide(slug)!
  const path = `/guides/${slug}`
  return {
    title,
    description,
    keywords: [
      `${g.category.toLowerCase()} Da Nang`,
      'expat Da Nang',
      'living in Da Nang',
      'Da Nang guide',
      'moving to Da Nang',
    ],
    alternates: { canonical: path },
    openGraph: {
      type: 'article',
      url: path,
      title,
      description,
      siteName: SITE.name,
      locale: SITE.locale,
      publishedTime: guideDateIso(g.published ?? g.updated),
      modifiedTime: guideDateIso(g.updated),
      authors: [SITE.name],
      section: g.category,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [OG_IMAGE],
    },
  }
}

/** Builds metadata for a standard page (canonical + OG). */
export function pageMetadata({
  title,
  description,
  path,
  keywords,
}: {
  title: string
  description: string
  path: string
  keywords?: string[]
}): Metadata {
  return {
    title,
    description,
    keywords,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      url: path,
      title,
      description,
      siteName: SITE.name,
      locale: SITE.locale,
      images: [{ url: OG_IMAGE, width: 1200, height: 630, alt: title }],
    },
    twitter: { card: 'summary_large_image', title, description, images: [OG_IMAGE] },
  }
}
