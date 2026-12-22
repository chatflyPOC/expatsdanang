import Link from 'next/link'
import { ArrowRightIcon } from '@/components/icons'
import { ButtonLink } from '@/components/ui/Button'
import { PROMO_LAST_DAY, formatUsd, getPackage } from '@/lib/advertise'
import { whatsappHref } from '@/lib/contact'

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
  const listing = getPackage('listing')
  const stats = [
    expatsHelped && { value: expatsHelped, label: 'expats helped by our team' },
    listings > 0 && { value: String(listings), label: 'places in the directory' },
    categories > 0 && { value: String(categories), label: 'categories, from cafés to clinics' },
    { value: formatUsd(listing.priceUsd), label: listing.promo
      ? `for ${listing.durationMonths} months, ${formatUsd(listing.regularPriceUsd)} after ${PROMO_LAST_DAY}`
      : `for ${listing.durationMonths} months, no hidden fees` },
  ].filter((s): s is { value: string; label: string } => Boolean(s))

  return (
    <section className="bg-[#0F6E56] py-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto text-center">
        <p className="text-sm font-medium uppercase tracking-wider text-[#9FE1CB] mb-3">For businesses</p>
        <h2 className="font-display text-[26px] sm:text-[36px] font-extrabold tracking-[-0.03em] leading-[1.1] text-white mb-3">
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
              <dd className="font-display text-3xl font-extrabold tabular-nums text-white">{s.value}</dd>
            </div>
          ))}
        </dl>

        {/* One button and one plain link: the second choice doesn't need to shout */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-x-6 gap-y-4">
          <ButtonLink href={listing.formPath} variant="inverse" size="lg">
            List your business <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
          </ButtonLink>
          <Link
            href="/advertise"
            className="inline-flex items-center min-h-11 font-semibold text-white underline decoration-[#9FE1CB] decoration-2 underline-offset-[6px] hover:decoration-white rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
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
            href={whatsappHref()}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2 text-white hover:text-[#E1F5EE]"
          >
            message us on WhatsApp
          </a>
          .
        </p>
      </div>
    </section>
  )
}
