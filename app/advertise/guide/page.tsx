import Link from 'next/link'
import type { Metadata } from 'next'
import { ChevronRightIcon } from '@/components/icons'
import { pageMetadata } from '@/lib/seo'
import { PACKAGES } from '@/lib/advertise'
import { GuideForm } from '@/components/advertise/GuideForm'
import { OrderSummary } from '@/components/advertise/FormParts'

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Submit a Sponsored Guide',
    description: 'Publish a sponsored guide in the Expats Da Nang Guides section for $15 a year.',
    path: '/advertise/guide',
  }),
  robots: { index: false, follow: true },
}

export default function GuideFormPage() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-5">
        <Link href="/advertise" className="hover:text-gray-700">For businesses</Link>
        <ChevronRightIcon size={12} />
        <span className="text-gray-700">Sponsored guide</span>
      </nav>
      <h1 className="text-3xl font-semibold text-gray-900 mb-2">Submit a sponsored guide</h1>
      <p className="text-gray-600 mb-8 max-w-2xl">
        Write about something you know well that expats in Da Nang need to understand. We publish it in
        the Guides section, labelled as sponsored, with your name and a link to your business.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">
        <GuideForm />
        <aside className="lg:sticky lg:top-24 self-start">
          <OrderSummary pkg={PACKAGES.guide}>
            <div className="mt-5 pt-4 border-t border-[#F3F4F6] text-xs text-gray-500 space-y-1.5">
              <p className="font-semibold text-gray-700">What makes a guide get accepted</p>
              <p>Specific facts: prices, steps, timings, documents.</p>
              <p>Written from experience, in plain English.</p>
              <p>Your business mentioned where it helps — not in every paragraph.</p>
            </div>
          </OrderSummary>
        </aside>
      </div>
    </div>
  )
}
