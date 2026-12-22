import { z } from 'zod'
import { AMENITIES, CATEGORIES, DISTRICTS } from '@/types/directory'
import { DRAFT_TOKEN_RE } from '@/lib/listing-drafts'
import { eventPassSchema, eventPromiseSchema, eventSchema } from '@/lib/event-form'
import {
  EVENT_DATE_PRICE_USD, EVENT_PASS_MONTHS, EVENT_PASS_PRICE_USD, EVENT_PASS_USES, EVENT_REVIEW_TIME, dateCount,
} from '@/lib/events'

/**
 * Paid submissions: a business lists itself in the directory, publishes a
 * sponsored guide, or posts events (by the date, or with a year pass). Shared by the forms (browser) and the API (server), so it
 * must stay free of secrets — bank details live in lib/advertise-server.ts.
 */

export type SubmissionKind = 'listing' | 'guide' | 'event' | 'event_pass'
export type SubmissionStatus = 'pending_payment' | 'paid' | 'published' | 'rejected' | 'cancelled'

/**
 * USD→VND rate used to turn the USD price into the amount on the QR code.
 * Fixed rather than live: the payer has to see the same number on the page,
 * in the email and in their banking app. Update it by hand when it drifts.
 */
export const USD_TO_VND = 26_300

/** Round up to the next 1,000 VND, the unit people type into banking apps. */
export function usdToVnd(usd: number): number {
  return Math.ceil((usd * USD_TO_VND) / 1000) * 1000
}

/** `duration_months` of an order that never expires (the column is NOT NULL). */
export const LIFETIME = 0

/** What never changes about a package. For prices, call getPackage(). */
export const PACKAGES: Record<SubmissionKind, { kind: SubmissionKind; name: string; formPath: string }> = {
  listing: { kind: 'listing', name: 'Directory listing', formPath: '/advertise/listing' },
  guide: { kind: 'guide', name: 'Sponsored guide', formPath: '/advertise/guide' },
  event: { kind: 'event', name: 'Event', formPath: '/advertise/event' },
  event_pass: { kind: 'event_pass', name: 'Event year pass', formPath: '/advertise/event?plan=pass' },
}

interface Offer {
  priceUsd: number
  /** Months online, or LIFETIME. */
  durationMonths: number
}

const REGULAR: Record<SubmissionKind, Offer> = {
  listing: { priceUsd: 15, durationMonths: 12 },
  guide: { priceUsd: 40, durationMonths: 12 },
  // Per date; an order costs this times the number of dates.
  event: { priceUsd: EVENT_DATE_PRICE_USD, durationMonths: LIFETIME },
  event_pass: { priceUsd: EVENT_PASS_PRICE_USD, durationMonths: EVENT_PASS_MONTHS },
}

/**
 * Discounted prices, through the end of 20 January 2027 in Vietnam. Pages and
 * orders go back to REGULAR by themselves after that; nothing to deploy.
 * Events are not part of the promotion.
 */
const PROMO: Partial<Record<SubmissionKind, Offer>> = {
  listing: { priceUsd: 5, durationMonths: 12 },
  guide: { priceUsd: 15, durationMonths: LIFETIME },
}
const PROMO_ENDS_AT = Date.parse('2027-01-21T00:00:00+07:00')
export const PROMO_LAST_DAY = '20 January 2027'

/** How long after the end a form opened at the promo price is still honoured. */
const PROMO_GRACE_MS = 24 * 60 * 60 * 1000

export interface AdvertisePackage extends Offer {
  kind: SubmissionKind
  name: string
  formPath: string
  regularPriceUsd: number
  /** True while priceUsd is the discounted price. */
  promo: boolean
}

/**
 * The package as sold right now. Call it on the server and pass the result to
 * client components, so the price shown is the one the page was rendered with.
 */
export function getPackage(kind: SubmissionKind, now = Date.now()): AdvertisePackage {
  const promo = now < PROMO_ENDS_AT ? PROMO[kind] : undefined
  return {
    ...PACKAGES[kind],
    ...(promo ?? REGULAR[kind]),
    regularPriceUsd: REGULAR[kind].priceUsd,
    promo: !!promo,
  }
}

/**
 * The package to charge for an order. Someone who opened the form before the
 * promo ended and sends it shortly after pays the price their form showed.
 */
export function getPackageForOrder(
  kind: SubmissionKind, quotedUsd: number | undefined, now = Date.now()
): AdvertisePackage {
  const inGrace = now >= PROMO_ENDS_AT && now < PROMO_ENDS_AT + PROMO_GRACE_MS
  return inGrace && quotedUsd !== undefined && quotedUsd === PROMO[kind]?.priceUsd
    ? getPackage(kind, PROMO_ENDS_AT - 1)
    : getPackage(kind, now)
}

/** "12 months" or "no end date". */
export function formatDuration(months: number): string {
  return months === LIFETIME ? 'no end date' : `${months} months`
}

/** What an order buys, after the package name: "12 months", "3 dates". */
export function describeOrder(kind: SubmissionKind, durationMonths: number, dates = 1): string {
  if (kind === 'event') return dateCount(dates)
  if (kind === 'event_pass') return `${EVENT_PASS_USES} dates in ${durationMonths} months`
  return formatDuration(durationMonths)
}

/** How each kind is named in emails, on the order page and in the admin. */
export const KIND_WORDS: Record<SubmissionKind, { subject: string; thing: string }> = {
  listing: { subject: 'Business', thing: 'listing' },
  guide: { subject: 'Article', thing: 'guide' },
  event: { subject: 'Event', thing: 'event' },
  event_pass: { subject: 'Host', thing: 'year pass' },
}

/** The order's title, from the stored form: which field it is depends on the kind. */
export function orderTitle(kind: SubmissionKind, payload: { name?: unknown; title?: unknown; host_name?: unknown }): string {
  const v = kind === 'listing' ? payload.name : kind === 'event_pass' ? payload.host_name : payload.title
  return typeof v === 'string' ? v : ''
}

// ---------------------------------------------------------------------------
// Payment — bank transfer by VietQR
// ---------------------------------------------------------------------------

/**
 * The receiving account. Public by nature (it is printed on every QR code),
 * so it lives here rather than in env vars.
 */
export const PAYMENT_ACCOUNT = {
  bankName: 'Techcombank',
  /** NAPAS BIN, the bank id VietQR expects. Techcombank = 970407. */
  bankBin: '970407',
  accountNo: '19034791948013',
  /** Account holder as the bank spells it. Empty hides the line. */
  accountName: '',
}

/** Service tag in the transfer message, so the statement says what was bought. */
export const TRANSFER_SERVICE_TAG: Record<SubmissionKind, string> = {
  listing: 'LISTING',
  guide: 'GUIDE',
  event: 'EVENT',
  event_pass: 'PASS',
}

/**
 * Transfer message: order code + service, e.g. "EDN7K3Q9X LISTING".
 * Letters, digits and one space only — banks strip or reject anything else,
 * and VietQR caps the message at 25 characters.
 */
export function transferContent(code: string, kind: SubmissionKind): string {
  return `${code} ${TRANSFER_SERVICE_TAG[kind]}`
}

/**
 * VietQR Quick Link: an image URL that renders a scannable QR with the amount
 * and message pre-filled, no API key needed.
 * https://www.vietqr.io/danh-sach-api/link-tao-ma-nhanh/
 *
 * Asked for directly as .svg: the service 301-redirects .png and .jpg to the
 * SVG anyway (checked Dec 2026). That also means the code cannot go in an
 * email — Gmail and Outlook do not render SVG — so emails carry the transfer
 * details as text and link to the order page, which shows this image.
 */
export function vietQrImageUrl(amountVnd: number, content: string): string {
  const { bankBin, accountNo, accountName } = PAYMENT_ACCOUNT
  const params = new URLSearchParams({ amount: String(amountVnd), addInfo: content })
  if (accountName) params.set('accountName', accountName)
  return `https://img.vietqr.io/image/${bankBin}-${accountNo}-compact2.svg?${params}`
}

/**
 * The paid listing /advertise shows as its example. If it is taken down, the
 * page falls back to the newest owner listing, or hides the example.
 */
export const SAMPLE_LISTING_SLUG = 'zenith-spa-sauna-my-khe'

/** How long review usually takes, as promised on the page and in emails. */
export const REVIEW_TIME = '2 working days'

export const reviewTime = (kind: SubmissionKind) => (kind === 'event' ? EVENT_REVIEW_TIME : REVIEW_TIME)

export function formatUsd(n: number): string {
  return `$${n % 1 === 0 ? n : n.toFixed(2)}`
}

export function formatVnd(n: number): string {
  return `${n.toLocaleString('en-US')} VND`
}

export const STATUS_LABELS: Record<SubmissionStatus, string> = {
  pending_payment: 'Waiting for payment',
  paid: 'Paid, in review',
  published: 'Published',
  rejected: 'Not approved',
  cancelled: 'Cancelled',
}

// ---------------------------------------------------------------------------
// Limits
// ---------------------------------------------------------------------------

export const LISTING_MAX_IMAGES = 6
export const GUIDE_MIN_WORDS = 800
export const GUIDE_MAX_WORDS = 2500
export const GUIDE_MAX_LINKS = 3
export const GUIDE_MAX_IMAGES = 3
export const UPLOAD_MAX_BYTES = 5 * 1024 * 1024

export const GUIDE_CATEGORIES = ['Banking', 'Visas', 'Housing', 'Transport', 'Lifestyle', 'Health'] as const

// ---------------------------------------------------------------------------
// Schemas
// ---------------------------------------------------------------------------

/**
 * http(s) only. A bare z.url() accepts `javascript:` URLs, and these values
 * end up in public href attributes.
 */
const httpUrl = z.url({ protocol: /^https?$/, error: 'Enter a full link starting with https://' })
const optionalHttpUrl = z.union([httpUrl, z.literal('')]).optional()
const optionalText = (max: number) => z.string().trim().max(max).optional()

const enumOf = <T extends string>(values: readonly T[]) => z.enum(values as [T, ...T[]])

export const contactSchema = z.object({
  contact_name: z.string().trim().min(2, 'Your name is required').max(80),
  contact_email: z.email('Enter a valid email — the receipt goes here').max(120),
  contact_phone: z.string().trim().min(6, 'Phone, WhatsApp or Zalo number').max(30),
})

export const listingSchema = z
  .object({
    name: z.string().trim().min(2, 'Business name is required').max(100),
    category: enumOf(CATEGORIES.map((c) => c.slug)),
    short_description: z
      .string()
      .trim()
      .min(20, 'At least 20 characters')
      .max(160, 'Keep it under 160 characters'),
    description: optionalText(1500),
    district: enumOf(DISTRICTS.map((d) => d.value)),
    address: z.string().trim().min(5, 'Street address is required').max(200),
    maps_url: httpUrl,
    hours: optionalText(120),

    phone: optionalText(30),
    zalo: optionalText(30),
    website: optionalHttpUrl,
    facebook: optionalHttpUrl,
    email: z.union([z.email('Enter a valid email'), z.literal('')]).optional(),

    english_level: z.union([z.enum(['fluent', 'basic', 'none']), z.literal('')]).optional(),
    price_level: z.union([z.literal(1), z.literal(2), z.literal(3)]).optional(),
    payment_methods: z.array(z.enum(['cash', 'card', 'bank-transfer', 'e-wallet'])).max(4).default([]),
    amenities: z.array(enumOf(AMENITIES.map((a) => a.key))).max(AMENITIES.length).default([]),
    good_for: z.array(z.string().trim().min(1).max(30)).max(5, 'Up to 5 tags').default([]),

    images: z
      .array(httpUrl)
      .min(1, 'Add at least one photo')
      .max(LISTING_MAX_IMAGES, `Up to ${LISTING_MAX_IMAGES} photos`),
    images_rights: z.literal(true, 'Please confirm you may use these photos'),
  })
  .refine((v) => !!(v.phone || v.zalo || v.website || v.facebook || v.email), {
    message: 'Give customers at least one way to reach you',
    path: ['phone'],
  })

export type ListingInput = z.infer<typeof listingSchema>

const faqSchema = z.object({
  q: z.string().trim().min(5).max(200),
  a: z.string().trim().min(5).max(800),
})

export const guideSchema = z.object({
  title: z.string().trim().min(20, 'At least 20 characters').max(90, 'Keep it under 90 characters'),
  category: z.enum(GUIDE_CATEGORIES),
  excerpt: z
    .string()
    .trim()
    .min(50, 'At least 50 characters')
    .max(220, 'Keep it under 220 characters'),
  /** TipTap document. Rendered to HTML on the server; raw HTML is never accepted. */
  content_json: z.record(z.string(), z.unknown()),
  cover_image: httpUrl,

  author_name: z.string().trim().min(2, 'Author name is required').max(80),
  author_title: z.string().trim().min(2, 'Role is required').max(80),
  author_bio: z.string().trim().min(30, 'At least 30 characters').max(400),
  author_avatar_url: optionalHttpUrl,

  business_name: z.string().trim().min(2, 'Business name is required').max(100),
  business_url: httpUrl,

  key_takeaways: z.array(z.string().trim().min(5).max(160)).max(5).default([]),
  faqs: z.array(faqSchema).max(6).default([]),

  original_content: z.literal(true, 'Please confirm the article is your own and unpublished'),
  sponsored_label: z.literal(true, 'Please accept the Sponsored label'),
})

export type GuideInput = z.infer<typeof guideSchema>

export const agreementSchema = z.object({
  agree_rules: z.literal(true, 'Please accept the rules'),
  /** Honeypot: hidden field a person never fills in. */
  hp: z.string().max(0).optional(),
})

/** The price the form showed. Only read by getPackageForOrder, never charged as sent. */
const quotedUsd = z.number().optional()

export const submissionRequestSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('listing'),
    data: listingSchema,
    contact: contactSchema,
    agreement: agreementSchema,
    /** Set when the business finished a draft the team sent them. */
    draft_token: z.string().regex(DRAFT_TOKEN_RE).optional(),
    quoted_usd: quotedUsd,
  }),
  z.object({
    kind: z.literal('guide'),
    data: guideSchema,
    contact: contactSchema,
    agreement: agreementSchema,
    quoted_usd: quotedUsd,
  }),
  z.object({
    kind: z.literal('event'),
    data: eventSchema,
    promise: eventPromiseSchema,
    contact: contactSchema,
    agreement: agreementSchema,
    quoted_usd: quotedUsd,
  }),
  z.object({
    kind: z.literal('event_pass'),
    data: eventPassSchema,
    contact: contactSchema,
    agreement: agreementSchema,
    quoted_usd: quotedUsd,
  }),
])

export type SubmissionRequest = z.infer<typeof submissionRequestSchema>
