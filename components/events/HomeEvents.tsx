import Link from 'next/link'
import { ArrowRightIcon } from '@/components/icons'
import { EVENT_CATEGORIES, nextPerEvent, type EventOccurrence } from '@/lib/events'
import { PosterStrip } from './EventClientBits'
import { TodaySheet } from './TodaySheet'

/** What is on, on the homepage: today's sheet, four posters, the eight types. */
export function HomeEvents({ events, renderedAt }: { events: EventOccurrence[]; renderedAt: number }) {
  const each = nextPerEvent(events.filter((o) => !o.cancelled))
  const counts = new Map<string, number>()
  for (const e of each) counts.set(e.category, (counts.get(e.category) ?? 0) + 1)

  return (
    <section aria-labelledby="home-events" className="bg-[#0A3A5C] px-4 py-14 text-white sm:px-6 sm:py-20 lg:px-8">
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <div>
            <p className="mb-2.5 text-[15px] font-bold text-[#8FD0EE]">Events for expats</p>
            <h2 id="home-events" className="font-display text-[30px] font-extrabold leading-[1.06] tracking-[-0.03em] [text-wrap:balance] sm:text-[42px]">
              Find something to do in Da&nbsp;Nang
            </h2>
          </div>
          <Link href="/events" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-bold hover:text-[#A8D4F0]">
            See all events <ArrowRightIcon size={18} />
          </Link>
        </div>

        <TodaySheet events={events} renderedAt={renderedAt} limit={3} moreHref="/events" />
        {/* The sheet above already has the soonest; the posters look past it. */}
        <div className="mt-10"><PosterStrip events={each.length > 7 ? each.slice(3) : each} renderedAt={renderedAt} /></div>

        <h3 className="mt-11 mb-3.5 text-xl font-extrabold">Browse by type</h3>
        <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-[16px] border border-[#2A5674] bg-[#2A5674] lg:grid-cols-4">
          {EVENT_CATEGORIES.map((c) => {
            const n = counts.get(c.slug) ?? 0
            return (
              <li key={c.slug} className="flex">
                <Link
                  href={`/events?type=${c.slug}`}
                  className="flex min-h-[76px] flex-1 flex-col justify-center bg-[#0A3A5C] px-4 py-3 text-[15px] font-bold leading-snug transition-colors hover:bg-[#0E4870] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white"
                >
                  {c.label}
                  <span className="text-sm font-semibold text-[#A8D4F0]">{n === 0 ? 'None yet' : `${n} ${n === 1 ? 'event' : 'events'}`}</span>
                </Link>
              </li>
            )
          })}
        </ul>

        <p className="mt-7 text-[15px] text-[#C5E0F2]">
          Still choosing where to live?{' '}
          <Link href="/guides/best-neighborhoods-da-nang-expats" className="font-bold text-white underline underline-offset-4">
            Read the neighborhoods guide
          </Link>
        </p>
      </div>
    </section>
  )
}
