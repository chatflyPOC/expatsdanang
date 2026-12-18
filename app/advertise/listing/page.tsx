import Link from 'next/link'
import type { Metadata } from 'next'
import { ChevronRightIcon } from '@/components/icons'
import { pageMetadata } from '@/lib/seo'
import { PACKAGES } from '@/lib/advertise'
import { ListingForm } from '@/components/advertise/ListingForm'
import { OrderSummary } from '@/components/advertise/FormParts'

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'List Your Business — Expat Directory',
    description: 'Add your business to the Expats Da Nang directory for $5 a year.',
    path: '/advertise/listing',
  }),
  // A form, not content: /advertise is the page that should rank.
  robots: { index: false, follow: true },
}

export default function ListingFormPage() {
  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-5">
        <Link href="/advertise" className="hover:text-gray-700">For businesses</Link>
        <ChevronRightIcon size={12} />
        <span className="text-gray-700">Directory listing</span>
      </nav>
      <h1 className="text-3xl font-semibold text-gray-900 mb-2">List your business</h1>
      <p className="text-gray-600 mb-8 max-w-2xl">
        Fill this in once. After you submit you will get a QR code to pay, and we publish the listing
        once the payment arrives.
      </p>
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-10">
        <ListingForm />
        <aside className="lg:sticky lg:top-24 self-start">
          <OrderSummary pkg={PACKAGES.listing} />
        </aside>
      </div>
    </div>
  )
}
