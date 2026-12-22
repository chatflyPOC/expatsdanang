'use client'
import Link from 'next/link'
import { clsx } from 'clsx'
import { ArrowRightIcon } from '@/components/icons'
import { addDays, dayParts, todaySheet, vnDay, type EventOccurrence } from '@/lib/events'
import { CalendarHoles, EventRow, SHEET } from './EventBits'
import { useNow } from './useNow'

/**
 * Today on a big calendar sheet with what is on. On a day with nothing, the
 * sheet turns to the next day that has something, and says so.
 */
export function TodaySheet({ events, renderedAt, limit, moreHref }: {
  events: EventOccurrence[]
  renderedAt: number
  limit: number
  moreHref: string
}) {
  const now = useNow(renderedAt)
  const { day, items } = todaySheet(events, now)
  if (items.length === 0) return null
  const p = dayParts(day)
  const today = vnDay(now)
  const word = day === today ? 'today' : day === addDays(today, 1) ? 'tomorrow' : 'on the next day out'
  const count = `${items.length} ${items.length === 1 ? 'event' : 'events'} ${word}`

  return (
    <div className={SHEET}>
      <div className={clsx('py-[9px]', p.weekend ? 'bg-[#C9432C]' : 'bg-[#0F6E56]')}><CalendarHoles className="bg-[#0A3A5C]" /></div>
      <div className="grid md:grid-cols-[260px_minmax(0,1fr)]">
        <div className="flex items-center gap-4 border-b border-dashed border-[#CFC8B7] px-4 py-3.5 md:flex-col md:items-start md:justify-center md:gap-1 md:border-b-0 md:border-r md:px-7 md:py-6">
          <span className="hidden text-lg font-bold md:block">{p.weekday}</span>
          <span className={clsx('text-[72px] font-extrabold leading-[0.86] tracking-[-0.06em] tabular-nums md:-ml-1.5 md:text-[148px]', p.weekend && 'text-[#C9432C]')}>
            {p.date}
          </span>
          <span className="text-lg font-bold leading-snug">
            <span className="block md:hidden">{p.weekday}</span>
            {p.month} {p.year}
            <span className="block text-[15px] font-semibold text-[#4E5D68]">{count}</span>
          </span>
        </div>
        <div className="flex flex-col">
          <ul className="flex-1">
            {items.slice(0, limit).map((e) => (
              <li key={e.id} className="border-b border-[#ECE9E1]"><EventRow event={e} now={now} /></li>
            ))}
          </ul>
          <Link
            href={moreHref}
            className="flex min-h-[52px] items-center justify-center gap-2 text-[15px] font-bold transition-colors hover:bg-[#F4F2EC] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C]"
          >
            {items.length > limit ? `See all ${items.length} events ${word}` : 'See what is coming up'} <ArrowRightIcon size={18} />
          </Link>
        </div>
      </div>
    </div>
  )
}
