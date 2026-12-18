import Link from 'next/link'
import type { Metadata } from 'next'
import { BookIcon, CalendarIcon, CheckIcon, ChevronRightIcon, PinIcon, QrIcon, SearchIcon, SendIcon } from '@/components/icons'
import { pageMetadata } from '@/lib/seo'
import { PACKAGES, REVIEW_TIME, formatUsd, formatVnd, usdToVnd, AdvertisePackage } from '@/lib/advertise'

export const metadata: Metadata = pageMetadata({
  title: 'List Your Business on Expats Da Nang',
  description:
    'Reach foreigners living in Da Nang. List your business in the expat directory for $5 or publish a sponsored guide for $15 — each stays live for 12 months.',
  path: '/advertise',
  keywords: ['advertise to expats Da Nang', 'list business Da Nang', 'expat directory listing', 'sponsored guide Da Nang'],
})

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

const STEPS = [
  { icon: SendIcon, title: 'Submit', text: 'Fill in the form with your own text and photos.' },
  { icon: QrIcon, title: 'Pay', text: 'Scan the VietQR code — amount and message are filled in.' },
  { icon: SearchIcon, title: 'Review', text: `We check it and publish, usually within ${REVIEW_TIME}.` },
  { icon: CalendarIcon, title: 'Live 12 months', text: 'Renew at the same price when the year is up.' },
]

const FAQS = [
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

function PackageCard({
  pkg, icon: Icon, points, cta,
}: {
  pkg: AdvertisePackage
  icon: typeof PinIcon
  points: string[]
  cta: string
}) {
  return (
    <div className="flex flex-col bg-white border border-[#E5E7EB] rounded-2xl p-6 sm:p-7 shadow-sm">
      <div className="w-11 h-11 rounded-xl bg-[#E1F5EE] flex items-center justify-center mb-4">
        <Icon size={20} className="text-[#1D9E75]" />
      </div>
      <h2 className="text-lg font-semibold text-gray-900">{pkg.name}</h2>
      <p className="mt-2 flex items-baseline gap-2">
        <span className="text-4xl font-bold text-[#0A3A5C]">{formatUsd(pkg.priceUsd)}</span>
        <span className="text-sm text-gray-500">/ {pkg.durationMonths} months</span>
      </p>
      <p className="text-xs text-gray-400 mt-1">
        {formatVnd(usdToVnd(pkg.priceUsd))} by bank transfer · no VAT added
      </p>
      <ul className="mt-5 space-y-2.5 flex-1">
        {points.map((p) => (
          <li key={p} className="flex items-start gap-2 text-sm text-gray-600">
            <CheckIcon size={15} className="text-[#1D9E75] flex-none mt-0.5" />
            {p}
          </li>
        ))}
      </ul>
      <Link
        href={pkg.formPath}
        className="mt-6 inline-flex items-center justify-center bg-[#1D9E75] text-white font-medium px-5 py-3 rounded-full hover:bg-[#0F6E56] transition-colors text-sm"
      >
        {cta} →
      </Link>
    </div>
  )
}

export default function AdvertisePage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="bg-gradient-to-br from-[#E1F5EE] via-white to-white border-b border-[#E5E7EB]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
          <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-5">
            <Link href="/" className="hover:text-gray-700">Home</Link>
            <ChevronRightIcon size={12} />
            <span className="text-gray-700">For businesses</span>
          </nav>
          <span className="inline-block text-xs font-semibold text-[#1D9E75] bg-[#E1F5EE] border border-[#B6E5D4] px-3 py-1 rounded-full mb-4">
            For businesses
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">
            Put your business in front of expats in Da Nang
          </h1>
          <p className="text-gray-500 max-w-2xl">
            Foreigners use this site to find clinics, cafes, gyms, schools and services that work
            for them. Add your business to the directory, or share what you know in a guide.
          </p>
          <p className="text-sm text-gray-500 max-w-2xl mt-3">
            Dành cho doanh nghiệp: bạn tự chuẩn bị nội dung (bằng tiếng Anh) và ảnh, thanh toán bằng
            chuyển khoản VietQR, chúng tôi duyệt và đăng trong 12 tháng.
          </p>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-16">
        <div className="grid md:grid-cols-2 gap-6">
          <PackageCard pkg={PACKAGES.listing} icon={PinIcon} points={LISTING_POINTS} cta="List my business" />
          <PackageCard pkg={PACKAGES.guide} icon={BookIcon} points={GUIDE_POINTS} cta="Submit a guide" />
        </div>

        <section>
          <h2 className="text-xl font-semibold text-gray-900 mb-6">How it works</h2>
          <ol className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="border border-[#E5E7EB] rounded-xl p-5">
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-6 h-6 rounded-full bg-[#1D9E75] text-white text-xs font-semibold flex items-center justify-center">
                    {i + 1}
                  </span>
                  <Icon size={16} className="text-[#1D9E75]" />
                  <span className="font-semibold text-gray-900 text-sm">{title}</span>
                </div>
                <p className="text-sm text-gray-600">{text}</p>
              </li>
            ))}
          </ol>
          <p className="text-sm text-gray-500 mt-4 bg-gray-50 border border-[#E5E7EB] rounded-lg px-4 py-3">
            Prices are final: no VAT is added, and we do not issue VAT invoices (không xuất hoá đơn VAT).
          </p>
        </section>

        <section id="rules" className="scroll-mt-24 max-w-3xl">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Rules for paid content</h2>
          <div className="space-y-4 text-sm text-gray-600 leading-relaxed">
            <p>
              <strong className="text-gray-900">Your content, in English.</strong> You write the text and
              supply the photos. We fix formatting and obvious typos, but we do not rewrite. Photos must
              be your own or ones you have the right to use.
            </p>
            <p>
              <strong className="text-gray-900">Accurate and current.</strong> Prices, hours, English level
              and payment methods have to match what a customer will find. We may take down a listing
              that turns out to be misleading.
            </p>
            <p>
              <strong className="text-gray-900">Paying is disclosed.</strong> A paid listing is shown as
              provided by the business and never carries our verified badge unless our team checks it.
              Guides are labelled “Sponsored”, and their links are marked as sponsored for search
              engines, as Google requires for paid links.
            </p>
            <p>
              <strong className="text-gray-900">A guide has to be useful on its own.</strong> Write what an
              expat needs to know — how something works, what it costs, what to watch out for. An
              article that is mainly a sales pitch will be sent back. It must be original and not
              published anywhere else. {PACKAGES.guide.durationMonths}-month term, 800–2,500 words.
            </p>
            <p>
              <strong className="text-gray-900">What we do not publish.</strong> Gambling, adult or dating
              services, weapons, drugs, trading or crypto schemes, visa or document fraud, multi-level
              marketing, invented reviews or unprovable claims such as “best in Da Nang”.
            </p>
            <p>
              <strong className="text-gray-900">After 12 months</strong> the listing or guide comes down
              unless you renew it for another year at the same price.
            </p>
          </div>
        </section>

        <section className="max-w-3xl">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Questions</h2>
          <div className="space-y-3">
            {FAQS.map((f) => (
              <details key={f.q} className="group border border-[#E5E7EB] rounded-xl overflow-hidden">
                <summary className="flex items-center justify-between px-5 py-4 cursor-pointer font-medium text-gray-900 list-none hover:bg-gray-50">
                  {f.q}
                  <ChevronRightIcon size={16} className="text-gray-400 transition-transform group-open:rotate-90" />
                </summary>
                <p className="px-5 pb-4 pt-1 text-sm text-gray-600 leading-relaxed">{f.a}</p>
              </details>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
