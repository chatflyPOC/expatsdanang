import { ArrowRightIcon } from '@/components/icons'
import { ButtonLink } from '@/components/ui/Button'
import { PACKAGES, formatUsd } from '@/lib/advertise'
import { EVENT_DATE_PRICE_USD, EVENT_PASS_PRICE_USD, EVENT_PASS_USES } from '@/lib/events'

/** The invitation to hosts at the foot of the events pages. */
export function HostBand() {
  return (
    <div className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 rounded-[22px] bg-[#0F6E56] p-6 text-white sm:p-11">
      <div className="min-w-0 flex-[1_1_360px]">
        <h2 className="font-display text-[26px] sm:text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] [text-wrap:balance]">
          Running something expats would enjoy?
        </h2>
        <p className="mt-3 max-w-[36rem] text-[#D5F0E6]">
          Each date costs {formatUsd(EVENT_DATE_PRICE_USD)}, or get a year pass: {EVENT_PASS_USES} dates for{' '}
          {formatUsd(EVENT_PASS_PRICE_USD)}. We check every event before it goes up.
        </p>
      </div>
      <ButtonLink href={PACKAGES.event.formPath} variant="inverse" size="lg">
        List your event <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
      </ButtonLink>
    </div>
  )
}
