import Link from 'next/link'
import Image from 'next/image'
import { clsx } from 'clsx'
import { ArrowRightIcon } from '@/components/icons'
import {
  EVENT_CATEGORY, dayParts, eventPath, formatEventPrice, formatTimeRange, isOnNow, vnTime, whenLabel,
  type EventCategory, type EventOccurrence,
} from '@/lib/events'
import { EventArt } from './EventArt'

/** The two punched holes of a tear-off calendar. */
export function CalendarHoles({ className = 'bg-white' }: { className?: string }) {
  return (
    <span aria-hidden="true" className="flex w-full justify-around">
      <span className={clsx('size-2 rounded-full', className)} />
      <span className={clsx('size-2 rounded-full', className)} />
    </span>
  )
}

/** A stack of calendar sheets: square at the binding, round and thick below. */
export const SHEET = 'overflow-hidden rounded-[6px_6px_14px_14px] bg-white text-[#0E1E2B] shadow-[0_5px_0_#E4DFD2,0_10px_0_#CFC8B7]'

export function CalendarLeaf({ day }: { day: string }) {
  const p = dayParts(day)
  return (
    <div className={clsx(SHEET, 'w-full max-w-[104px] self-start text-center')}>
      <div className={clsx('py-1.5', p.weekend ? 'bg-[#C9432C]' : 'bg-[#0F6E56]')}><CalendarHoles /></div>
      <div className="px-1 pt-2 pb-2.5 text-[13px] font-bold leading-tight">
        <span className="block">{p.weekdayShort}</span>
        <span className={clsx('block text-[40px] font-extrabold leading-[1.05] tracking-[-0.04em] tabular-nums', p.weekend && 'text-[#C9432C]')}>
          {p.date}
        </span>
        <span className="block">{p.monthShort}</span>
      </div>
    </div>
  )
}

export function statusNote(o: Pick<EventOccurrence, 'cancelled' | 'soldOut'>): string | null {
  return o.cancelled ? 'Cancelled' : o.soldOut ? 'Full' : null
}

/** One line in a day's list. */
export function EventRow({ event, now }: { event: EventOccurrence; now: number }) {
  const live = isOnNow(event, now)
  const note = statusNote(event)
  const price = formatEventPrice(event.priceVnd)
  return (
    <Link
      href={eventPath(event.slug)}
      className="group grid min-h-[72px] grid-cols-[52px_minmax(0,1fr)_20px] items-center gap-3 px-4 py-3 text-[#0E1E2B] transition-colors hover:bg-[#F4F2EC] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C] sm:grid-cols-[72px_minmax(0,1fr)_auto_20px] sm:gap-4 sm:px-5"
    >
      <span className={clsx('text-[15px] font-extrabold leading-tight tabular-nums', live && 'text-[#C9432C]')}>
        {live ? 'On now' : vnTime(event.start)}
      </span>
      <span className="min-w-0">
        <span className={clsx('block text-[17px] font-bold leading-snug', event.cancelled && 'line-through decoration-[#C9432C]')}>
          {event.title}
        </span>
        <span className="mt-0.5 block text-sm leading-snug text-[#4E5D68]">
          <span aria-hidden="true" className="mr-1.5 inline-block size-2.5 rounded-[3px]" style={{ background: EVENT_CATEGORY[event.category].swatch }} />
          {EVENT_CATEGORY[event.category].label} · {event.venue}, {event.area}
          {note && <strong className="font-bold text-[#B42318]"> · {note}</strong>}
        </span>
      </span>
      <span className="hidden text-sm font-bold sm:block">{price}</span>
      <ArrowRightIcon size={18} className="text-[#5B6B76] transition-transform group-hover:translate-x-0.5" />
    </Link>
  )
}

export interface PosterProps {
  category: EventCategory
  title: string
  when: string
  price: string
  time: string
  place: string
  posterUrl?: string | null
  note?: string | null
  /** The large first poster of a grid. */
  big?: boolean
  sizes?: string
}

/**
 * An event's poster. The words sit above the picture, never on it, so an
 * uploaded photo of any shape cannot hide them.
 */
export function Poster({ category, title, when, price, time, place, posterUrl, note, big, sizes }: PosterProps) {
  const c = EVENT_CATEGORY[category]
  return (
    <span
      className="flex h-full min-h-[270px] flex-col overflow-hidden rounded-[14px] shadow-[0_0_0_1px_#E7E4DC] sm:min-h-[330px]"
      style={{ background: c.bg, color: c.fg }}
    >
      <span className="flex flex-wrap justify-between gap-x-2 px-3.5 pt-3.5 text-[13px] font-bold sm:px-4 sm:pt-4">
        <span>{when}</span>
        <span>{note ?? price}</span>
      </span>
      <strong
        className={clsx(
          'px-3.5 pt-2 pb-3 font-extrabold leading-[1.1] tracking-[-0.02em] [overflow-wrap:anywhere] [text-wrap:balance] sm:px-4',
          big ? 'text-[24px] sm:text-[34px]' : 'text-[18px] sm:text-[21px]'
        )}
      >
        {title}
      </strong>
      {posterUrl ? (
        <span className="relative block min-h-[150px] flex-1">
          <Image src={posterUrl} alt="" fill sizes={sizes ?? '(max-width: 760px) 66vw, 300px'} className="object-cover" />
        </span>
      ) : (
        <EventArt category={category} className="block w-full flex-1 [min-height:120px]" />
      )}
      <span className="bg-white px-3.5 py-3 text-sm leading-snug text-[#0E1E2B] sm:px-4">
        <span className="block font-bold tabular-nums">{time}</span>
        <span className="block text-[#4E5D68]">{place}</span>
      </span>
    </span>
  )
}

export function PosterLink({ event, now, big, sizes, className }: {
  event: EventOccurrence
  now: number
  big?: boolean
  sizes?: string
  className?: string
}) {
  return (
    <Link
      href={eventPath(event.slug)}
      className={clsx(
        'block rounded-[14px] transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1AA5D8]',
        className
      )}
    >
      <Poster
        category={event.category}
        title={event.title}
        when={whenLabel(event, now)}
        price={formatEventPrice(event.priceVnd)}
        time={formatTimeRange(event.start, event.end)}
        place={`${event.venue}, ${event.area}`}
        posterUrl={event.posterUrl}
        note={statusNote(event)}
        big={big}
        sizes={sizes}
      />
    </Link>
  )
}
