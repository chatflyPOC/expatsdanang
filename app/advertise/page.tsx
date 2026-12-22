import Link from 'next/link'
import type { Metadata } from 'next'
import {
  ArrowRightIcon, BookIcon, CalendarIcon, ChatIcon, CheckIcon, ChevronRightIcon, InfoIcon,
  PinIcon, QrIcon, SearchIcon, SendIcon, StorefrontIcon,
} from '@/components/icons'
import { ButtonLink } from '@/components/ui/Button'
import { BusinessCard } from '@/components/directory/BusinessCard'
import { PromoNote, RegularPrice } from '@/components/advertise/FormParts'
import { pageMetadata } from '@/lib/seo'
import { whatsappHref } from '@/lib/contact'
import { getCategoryCounts, getSampleOwnerListing } from '@/lib/directory'
import { createPublicClient } from '@/lib/supabase/server'
import {
  LIFETIME, PACKAGES, PROMO_LAST_DAY, REVIEW_TIME, SAMPLE_LISTING_SLUG,
  formatUsd, formatVnd, getPackage, usdToVnd, AdvertisePackage,
} from '@/lib/advertise'
import {
  EVENT_DATE_PRICE_USD, EVENT_MIN_LEAD_HOURS, EVENT_PASS_MONTHS, EVENT_PASS_PRICE_USD, EVENT_PASS_USES, EVENT_REVIEW_TIME,
} from '@/lib/events'

// A function, not a constant: the prices change when the promo ends.
export function generateMetadata(): Metadata {
  const listing = getPackage('listing')
  const guide = getPackage('guide')
  return pageMetadata({
    title: 'List Your Business on Expats Da Nang',
    description:
      `Reach foreigners living in Da Nang. List your business in the expat directory for ${formatUsd(listing.priceUsd)} a year, post an event for ${formatUsd(EVENT_DATE_PRICE_USD)}, or publish a sponsored guide for ${formatUsd(guide.priceUsd)}.`,
    path: '/advertise',
    keywords: ['advertise to expats Da Nang', 'list business Da Nang', 'expat directory listing', 'sponsored guide Da Nang'],
  })
}

// The figures and the example listing come from the database; an hour is
// fresh enough for both.
export const revalidate = 3600

const LISTING_POINTS = [
  'A page for your business in the right directory category',
  'Photos, address, map link, opening hours and contact links',
  'The details expats filter on: English level, payment methods, amenities',
  'Appears in directory search and category pages',
]

const GUIDE_POINTS = [
  'Your article published in the Guides section',
  'Byline with your name, role and photo',
  'Up to 3 links to your business',
  'Clearly labelled “Sponsored” — readers trust what is disclosed',
]

const EVENT_POINTS = [
  'Your event in the calendar, with its own page',
  'A poster drawn for you if you have none',
  'Buttons to message you, get directions and save the date',
  `Or a year pass: ${EVENT_PASS_USES} dates in ${EVENT_PASS_MONTHS} months for ${formatUsd(EVENT_PASS_PRICE_USD)}`,
]

/** What the listing's own page holds, field by field from the listing form. */
const LISTING_PAGE_PARTS = [
  'Up to 6 photos, your choice of cover first',
  'Address, district and a Google Maps link',
  'Opening hours',
  'Phone, Zalo, website, Facebook and email',
  'English level, price level and payment methods',
  'Amenities expats look for, like an English menu or card payment',
]

const STEPS = [
  { icon: SendIcon, title: 'Submit', text: 'Fill in the form with your own text and photos.' },
  { icon: QrIcon, title: 'Pay', text: 'Scan the VietQR code — amount and message are filled in.' },
  { icon: SearchIcon, title: 'Review', text: `We check it and publish, usually within ${REVIEW_TIME}. Events take ${EVENT_REVIEW_TIME}.` },
  {
    icon: CalendarIcon,
    title: 'Stay online',
    text: `Listings run for 12 months, then renew at the price at that time. Guides ordered by ${PROMO_LAST_DAY} have no end date. Events leave the calendar after their last date.`,
  },
]

const RULES = [
  {
    title: 'Your content, in English.',
    text: 'You write the text and supply the photos — or we send you a draft listing to check and complete. Either way it is your listing: you confirm every detail before you send it. We fix formatting and obvious typos, but we do not rewrite what you send. Photos must be your own or ones you have the right to use.',
  },
  {
    title: 'Accurate and current.',
    text: 'Prices, hours, English level and payment methods have to match what a customer will find. We may take down a listing that turns out to be misleading.',
  },
  {
    title: 'Paying is disclosed.',
    text: 'A paid listing is shown as provided by the business and never carries our verified badge unless our team checks it. Guides are labelled “Sponsored”, and their links are marked as sponsored for search engines, as Google requires for paid links.',
  },
  {
    title: 'A guide has to be useful on its own.',
    text: `Write what an expat needs to know — how something works, what it costs, what to watch out for. An article that is mainly a sales pitch will be sent back. It must be original and not published anywhere else. 800–2,500 words.`,
  },
  {
    title: 'Events are open to foreigners.',
    text: `Send an event at least ${EVENT_MIN_LEAD_HOURS} hours before it starts. Each date is paid for separately. The host answers for the event and for any permit or notice it needs, and tells us when a date changes or is cancelled. A date the host cancels is not refunded.`,
  },
  {
    title: 'What we do not publish.',
    text: 'Gambling, adult or dating services, weapons, drugs, trading or crypto schemes, visa or document fraud, multi-level marketing, invented reviews or unprovable claims such as “best in Da Nang”.',
  },
  {
    title: 'How long it stays up.',
    text: `A listing comes down after 12 months unless you renew it at the price at that time. A guide ordered by ${PROMO_LAST_DAY} stays online for good, with nothing to renew; guides ordered later run for 12 months.`,
  },
]

const FAQS = [
  {
    q: 'Does a sponsored guide expire?',
    a: `Not if you order it by ${PROMO_LAST_DAY}: it stays in the Guides section with no end date and no renewal fee. Guides ordered after that run for 12 months.`,
  },
  {
    q: 'How do I pay?',
    a: 'By bank transfer. After you submit, the order page shows a VietQR code for our Techcombank account with the amount and the transfer message already filled in. Keep the message exactly as shown so we can match the payment.',
  },
  {
    q: 'Do you add VAT or issue invoices?',
    a: 'No. The price shown is the full amount you pay, and we do not issue VAT invoices (không xuất hoá đơn VAT).',
  },
  {
    q: 'What if you do not publish it?',
    a: 'We tell you why. If you already paid, we refund the full amount to the account it came from — or you can fix the issue and we publish it without paying again.',
  },
  {
    q: 'Can I change my listing after it goes live?',
    a: 'Yes. Reply to the confirmation email with the corrections — new phone number, new hours, a better photo — and we update it at no charge.',
  },
  {
    q: 'Can I pay to get the verified badge?',
    a: 'No. The badge means our team visited or called and checked the details, and that check is free and cannot be bought. A paid listing is shown as provided by the business until we have checked it.',
  },
]

const WA_HREF = whatsappHref('Hi! I have a question about listing my business.')

/** The same "expats helped" figure the homepage shows, from site_stats. */
async function getExpatsHelped(): Promise<string | undefined> {
  try {
    const { data } = await createPublicClient()
      .from('site_stats')
      .select('value')
      .eq('key', 'expats_helped')
      .maybeSingle()
    return (data as { value: string } | null)?.value || undefined
  } catch {
    return undefined
  }
}

function SectionHeading({ title, text, id }: { title: string; text?: string; id?: string }) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3 mb-8">
      <h2
        id={id}
        className="font-display text-[28px] sm:text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0E1E2B] max-w-[34rem] [text-wrap:balance]"
      >
        {title}
      </h2>
      {text && <p className="max-w-[26rem] text-[15px] leading-relaxed text-[#3E4E59]">{text}</p>}
    </div>
  )
}

function PackageCard({
  pkg, icon: Icon, bestFor, points, cta, primary, unit,
}: {
  pkg: AdvertisePackage
  icon: typeof PinIcon
  bestFor: string
  points: string[]
  cta: string
  primary?: boolean
  /** What the price buys, where it is not a length of time. */
  unit?: string
}) {
  return (
    <div className="flex flex-col rounded-[22px] border border-[#E7E4DC] bg-white p-6 sm:p-8">
      <div className="flex items-center gap-3">
        <span className="size-12 shrink-0 rounded-[14px] bg-[#E1F5EE] text-[#0F6E56] flex items-center justify-center">
          <Icon size={22} />
        </span>
        <div>
          <h3 className="text-[20px] font-bold leading-tight text-[#0E1E2B]">{pkg.name}</h3>
          <p className="text-sm text-[#5B6B76] mt-0.5">{bestFor}</p>
        </div>
      </div>

      <p className="mt-6 flex items-baseline gap-2">
        <span className="font-display text-[44px] font-extrabold leading-none tracking-[-0.03em] tabular-nums text-[#0E1E2B]">
          {formatUsd(pkg.priceUsd)}
        </span>
        {pkg.promo && <RegularPrice pkg={pkg} className="text-[22px]" />}
        <span className="text-[15px] text-[#5B6B76]">
          {unit ?? (pkg.durationMonths === LIFETIME ? 'once, no end date' : `for ${pkg.durationMonths} months`)}
        </span>
      </p>
      <p className="mt-2 text-[13px] text-[#5B6B76]">
        {formatVnd(usdToVnd(pkg.priceUsd))} by bank transfer · no VAT added
      </p>
      <PromoNote pkg={pkg} className="mt-4" />

      <ul className="mt-6 pt-6 border-t border-[#EFECE4] space-y-3 flex-1">
        {points.map((p) => (
          <li key={p} className="flex items-start gap-2.5 text-[15px] leading-snug text-[#3E4E59]">
            <CheckIcon size={18} className="text-[#0F6E56] flex-none mt-px" />
            {p}
          </li>
        ))}
      </ul>

      <ButtonLink href={pkg.formPath} variant={primary ? 'primary' : 'secondary'} size="lg" block className="mt-8">
        {cta} <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
      </ButtonLink>
    </div>
  )
}

export default async function AdvertisePage() {
  const [expatsHelped, categoryCounts, sample] = await Promise.all([
    getExpatsHelped(),
    getCategoryCounts(),
    getSampleOwnerListing(SAMPLE_LISTING_SLUG),
  ])
  const listingPkg = getPackage('listing')
  const listingTotal = Object.values(categoryCounts).reduce((sum, n) => sum + n, 0)
  const categoryTotal = Object.keys(categoryCounts).length

  // Every figure is real: a missing one is left out rather than guessed.
  const stats = [
    expatsHelped && { value: expatsHelped, label: 'expats our team has helped settle in' },
    listingTotal > 0 && { value: String(listingTotal), label: 'places listed in the directory' },
    categoryTotal > 0 && { value: String(categoryTotal), label: 'categories, from cafés to clinics' },
  ].filter((s): s is { value: string; label: string } => Boolean(s))

  return (
    <div className="bg-[#FBFAF6]">
      {/* Hero */}
      <section className="px-4 sm:px-6 lg:px-8 pt-8 pb-14 sm:pt-10 sm:pb-20">
        <div className="max-w-[1200px] mx-auto">
          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-[#5B6B76] mb-8">
            <Link href="/" className="hover:text-[#0E1E2B]">Home</Link>
            <ChevronRightIcon size={12} />
            <span className="text-[#0E1E2B]">For businesses</span>
          </nav>

          <div className="grid lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] gap-10 lg:gap-16 items-end">
            <div>
              <p className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#0F6E56]">
                <StorefrontIcon size={18} /> For businesses
              </p>
              <h1 className="font-display text-[34px] sm:text-[48px] font-extrabold leading-[1.05] tracking-[-0.035em] text-[#0E1E2B] mb-4 [text-wrap:balance]">
                Put your business in front of expats in Da Nang
              </h1>
              <p className="text-[17px] leading-relaxed text-[#3E4E59] max-w-[36rem]">
                Foreigners use this site to find clinics, cafés, gyms, schools and services that work
                for them. A listing shows them what they check before they go: whether staff speak
                English, whether you take cards, and roughly what it costs.
              </p>
              <p className="text-[15px] leading-relaxed text-[#5B6B76] max-w-[36rem] mt-3">
                Dành cho doanh nghiệp: bạn tự chuẩn bị nội dung (bằng tiếng Anh) và ảnh, thanh toán bằng
                chuyển khoản VietQR, chúng tôi duyệt và đăng.
                {listingPkg.promo &&
                  ' Giá ưu đãi đến hết ngày 20/01/2027. Bài viết đặt trong thời gian này được đăng trọn đời, không có ngày hết hạn.'}
              </p>
              <div className="mt-8 flex flex-col sm:flex-row sm:items-center gap-x-6 gap-y-4">
                <ButtonLink href={PACKAGES.listing.formPath} size="lg">
                  List my business for {formatUsd(listingPkg.priceUsd)}
                  <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
                </ButtonLink>
                {sample && (
                  <a
                    href="#example"
                    className="inline-flex items-center justify-center sm:justify-start min-h-11 font-semibold text-[#0F6E56] underline decoration-[#B6E5D4] decoration-2 underline-offset-[6px] hover:decoration-[#0F6E56] rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C]"
                  >
                    See a real listing
                  </a>
                )}
              </div>
            </div>

            {stats.length > 0 && (
              <dl className="grid grid-cols-1 sm:grid-cols-3 lg:grid-cols-1 gap-px overflow-hidden rounded-[22px] border border-[#E7E4DC] bg-[#E7E4DC]">
                {stats.map((s) => (
                  <div key={s.label} className="bg-white px-6 py-5 flex flex-col-reverse gap-1">
                    <dt className="text-sm text-[#5B6B76]">{s.label}</dt>
                    <dd className="font-display text-[34px] font-extrabold leading-none tracking-[-0.02em] tabular-nums text-[#0E1E2B]">
                      {s.value}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </section>

      {/* Packages */}
      <section aria-labelledby="packages" className="px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="max-w-[1200px] mx-auto">
          <SectionHeading
            id="packages"
            title="Three ways to be found"
            text="The price shown is the whole price, with no VAT added."
          />
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            <PackageCard
              pkg={listingPkg}
              icon={PinIcon}
              bestFor="For a place expats can visit or call"
              points={LISTING_POINTS}
              cta="List my business"
              primary
            />
            <PackageCard
              pkg={getPackage('event')}
              icon={CalendarIcon}
              bestFor="For something on a date"
              points={EVENT_POINTS}
              cta="List my event"
              unit="per date"
            />
            <PackageCard
              pkg={getPackage('guide')}
              icon={BookIcon}
              bestFor="For sharing what you know, under your name"
              points={GUIDE_POINTS}
              cta="Submit a guide"
            />
          </div>
        </div>
      </section>

      {/* A real paid listing, right under the prices: what the buyer gets */}
      {sample && (
        <section
          id="example"
          aria-labelledby="example-heading"
          className="scroll-mt-24 bg-white border-y border-[#ECE8DF] px-4 sm:px-6 lg:px-8 py-16 sm:py-24"
        >
          <div className="max-w-[1200px] mx-auto grid lg:grid-cols-[minmax(0,380px)_minmax(0,1fr)] gap-10 lg:gap-20 items-center">
            <div className="lg:order-2">
              <p className="mb-3 text-sm font-bold text-[#0F6E56]">Example</p>
              <h2
                id="example-heading"
                className="font-display text-[28px] sm:text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0E1E2B] mb-4 [text-wrap:balance]"
              >
                What your listing looks like
              </h2>
              <p className="text-[16px] leading-relaxed text-[#3E4E59] max-w-[34rem]">
                {sample.name} sent this listing in through this page. Like every paid listing, it is
                marked “Listed by the business” until our team has checked it, and the verified badge
                cannot be bought.
              </p>

              <p className="mt-8 mb-4 text-[15px] font-bold text-[#0E1E2B]">The card links to its own page, with:</p>
              <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-3">
                {LISTING_PAGE_PARTS.map((part) => (
                  <li key={part} className="flex items-start gap-2.5 text-[15px] leading-snug text-[#3E4E59]">
                    <CheckIcon size={18} className="text-[#0F6E56] flex-none mt-px" />
                    {part}
                  </li>
                ))}
              </ul>

              <ButtonLink
                href={`/directory/${sample.category}/${sample.slug}`}
                variant="secondary"
                className="mt-8"
              >
                Open the full listing <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
              </ButtonLink>
            </div>

            <figure className="rounded-[22px] bg-[#FBFAF6] border border-[#E7E4DC] p-4 sm:p-5 w-full max-w-[380px] mx-auto lg:mx-0">
              {/* Shown as a paid listing appears: no badge it did not buy. */}
              <BusinessCard
                business={{ ...sample, verified: false, featured: false }}
                imageSizes="(max-width: 1024px) 90vw, 340px"
              />
              <figcaption className="mt-3 text-center text-[13px] text-[#5B6B76]">
                As it appears in the directory
              </figcaption>
            </figure>
          </div>
        </section>
      )}

      {/* How it works */}
      <section aria-labelledby="how" className="px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
        <div className="max-w-[1200px] mx-auto">
          <SectionHeading id="how" title="How it works" text="You write it, we check it. No account to create." />
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="rounded-[18px] border border-[#E7E4DC] bg-white p-5">
                <div className="flex items-center justify-between mb-4">
                  <span className="size-8 rounded-[10px] bg-[#0F6E56] text-white text-sm font-bold tabular-nums flex items-center justify-center">
                    {i + 1}
                  </span>
                  <Icon size={20} className="text-[#0F6E56]" />
                </div>
                <p className="text-[17px] font-bold text-[#0E1E2B] mb-1">{title}</p>
                <p className="text-[15px] leading-snug text-[#3E4E59]">{text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 flex items-start gap-2.5 text-sm text-[#5B6B76]">
            <InfoIcon size={18} className="flex-none text-[#5B6B76]" />
            Prices are final: no VAT is added, and we do not issue VAT invoices (không xuất hoá đơn VAT).
          </p>
        </div>
      </section>

      {/* Rules */}
      <section id="rules" aria-labelledby="rules-heading" className="scroll-mt-24 px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="max-w-[1200px] mx-auto">
          <SectionHeading
            id="rules-heading"
            title="Rules for paid content"
            text="Paid content is labelled as paid, so readers can keep trusting the rest of the site."
          />
          <div className="grid md:grid-cols-2 gap-px overflow-hidden rounded-[22px] border border-[#E7E4DC] bg-[#E7E4DC]">
            {RULES.map((r) => (
              <div key={r.title} className="bg-white p-6">
                <p className="text-[15px] leading-relaxed text-[#3E4E59]">
                  <strong className="font-bold text-[#0E1E2B]">{r.title}</strong> {r.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section aria-labelledby="questions" className="px-4 sm:px-6 lg:px-8 pb-16 sm:pb-24">
        <div className="max-w-3xl mx-auto">
          <h2
            id="questions"
            className="font-display text-[28px] sm:text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0E1E2B] mb-8"
          >
            Questions
          </h2>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group rounded-[16px] border border-[#E7E4DC] bg-white overflow-hidden">
                <summary className="flex items-center justify-between gap-4 min-h-14 px-5 py-4 cursor-pointer list-none text-[16px] font-semibold text-[#0E1E2B] hover:bg-[#FBFAF6] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C] [&::-webkit-details-marker]:hidden">
                  {f.q}
                  <ChevronRightIcon size={18} className="flex-none text-[#9AA5AD] transition-transform group-open:rotate-90" />
                </summary>
                <p className="px-5 pb-5 text-[15px] leading-relaxed text-[#3E4E59]">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* Closing band */}
      <section className="bg-[#0F6E56] px-4 sm:px-6 lg:px-8 py-16">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="font-display text-[26px] sm:text-[36px] font-extrabold leading-[1.1] tracking-[-0.03em] text-white mb-3 [text-wrap:balance]">
            Ready to be found?
          </h2>
          <p className="text-[#D4F2E7] mb-8">
            Have your photos ready, fill in the form once, and we usually publish within {REVIEW_TIME} of
            your payment.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-4">
            <ButtonLink href={PACKAGES.listing.formPath} variant="inverse" size="lg">
              List my business <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
            </ButtonLink>
            <Link
              href={PACKAGES.guide.formPath}
              className="inline-flex items-center min-h-11 font-semibold text-white underline decoration-[#9FE1CB] decoration-2 underline-offset-[6px] hover:decoration-white rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              Submit a guide
            </Link>
          </div>
          <p className="mt-8 text-sm text-[#D4F2E7]">
            Questions first?{' '}
            <a
              href={WA_HREF}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 underline underline-offset-2 text-white hover:text-[#E1F5EE]"
            >
              <ChatIcon size={15} /> Message us on WhatsApp
            </a>
          </p>
        </div>
      </section>
    </div>
  )
}
