import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PACKAGES, formatUsd } from '@/lib/advertise'

const WHATSAPP_GROUP_URL = 'https://chat.whatsapp.com/FRt3UeJfMw33rEpnBVC8XG'

interface Props {
  /** The site's own "expats helped" figure from site_stats, e.g. "200+". */
  expatsHelped?: string
  /** Live counts from the directory; 0 hides the figure. */
  listings: number
  categories: number
}

/**
 * Homepage closing band: asks local businesses to list themselves. Every figure
 * is real — the directory counts come from the database and refresh with the
 * page, and a figure that is missing is left out rather than guessed.
 */
export function ListBusinessBanner({ expatsHelped, listings, categories }: Props) {
  const listing = PACKAGES.listing
  const stats = [
    expatsHelped && { value: expatsHelped, label: 'expats helped by our team' },
    listings > 0 && { value: String(listings), label: 'places in the directory' },
    categories > 0 && { value: String(categories), label: 'categories, from cafés to clinics' },
    { value: formatUsd(listing.priceUsd), label: `for ${listing.durationMonths} months, no hidden fees` },
  ].filter((s): s is { value: string; label: string } => Boolean(s))

  return (
    <section className="bg-[#0F6E56] py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-[#9FE1CB] mb-3">For businesses</p>
        <h2 className="text-2xl sm:text-3xl font-semibold text-white mb-3">
          Put your business in front of Da Nang&apos;s expats
        </h2>
        <p className="text-[#D4F2E7] max-w-2xl mx-auto mb-10">
          Expats come here to find places that work in English: cafés, clinics, gyms, shops and services.
          List yours for a year, or publish a guide that answers their questions.
        </p>

        <dl className="grid grid-cols-2 lg:grid-cols-4 gap-px overflow-hidden rounded-2xl bg-[#2A8A70] mb-10">
          {stats.map((s) => (
            <div key={s.label} className="bg-[#0F6E56] px-4 py-6 flex flex-col-reverse gap-1">
              <dt className="text-sm text-[#D4F2E7]">{s.label}</dt>
              <dd className="text-3xl font-semibold text-white">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            href={listing.formPath}
            className="inline-flex items-center gap-2 bg-[#E1F5EE] text-[#085041] font-medium px-6 py-3 rounded-full hover:bg-white transition-colors"
          >
            List your business <ArrowRight size={18} aria-hidden />
          </Link>
          <Link
            href="/advertise"
            className="inline-flex items-center border border-[#9FE1CB] text-white font-medium px-6 py-3 rounded-full hover:bg-[#0B5C48] transition-colors"
          >
            See both packages
          </Link>
        </div>

        <p className="mt-10 text-sm text-[#D4F2E7]">
          Need help settling in instead?{' '}
          <Link href="/get-help" className="underline underline-offset-2 text-white hover:text-[#E1F5EE]">
            Send us a message
          </Link>{' '}
          or{' '}
          <a
            href={WHATSAPP_GROUP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 text-white hover:text-[#E1F5EE]"
          >
            join our WhatsApp group
          </a>
          .
        </p>
      </div>
    </section>
  )
}
