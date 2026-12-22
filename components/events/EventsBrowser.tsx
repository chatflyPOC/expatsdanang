'use client'
import { useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { clsx } from 'clsx'
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons'
import { Button, IconButton } from '@/components/ui/Button'
import {
  EVENT_CATEGORIES, EVENT_CATEGORY, addDays, dayParts, eventPath, isEventCategory, nextPerEvent, vnDay, vnTime,
  weekendDays, type EventCategory, type EventOccurrence,
} from '@/lib/events'
import { CalendarLeaf, EventRow, PosterLink, statusNote } from './EventBits'
import { useNow } from './useNow'

type When = 'any' | 'today' | 'tomorrow' | 'weekend'

const WHENS: { id: When; label: string }[] = [
  { id: 'any', label: 'Any day' },
  { id: 'today', label: 'Today' },
  { id: 'tomorrow', label: 'Tomorrow' },
  { id: 'weekend', label: 'This weekend' },
]

const DAYS_PER_PAGE = 10
const H2 = 'font-display text-[26px] sm:text-[36px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0E1E2B] [text-wrap:balance]'

/** ?type=music, set by the homepage's category links. Null in the cached HTML. */
const subscribeNever = () => () => {}
const readType = () => new URLSearchParams(window.location.search).get('type')

function FilterChip({ on, onClick, swatch, children }: {
  on: boolean
  onClick: () => void
  swatch?: string
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={on}
      onClick={onClick}
      className={clsx(
        'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold whitespace-nowrap transition-colors',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C]',
        on ? 'border-[#0E1E2B] bg-[#0E1E2B] text-white' : 'border-[#D8D3C7] bg-white text-[#0E1E2B] hover:border-[#0E1E2B]/35'
      )}
    >
      {swatch && <span aria-hidden="true" className="size-3 rounded-[4px]" style={{ background: swatch }} />}
      {children}
    </button>
  )
}

function groupByDay(list: EventOccurrence[], today: string): { day: string; items: EventOccurrence[] }[] {
  const days = new Map<string, EventOccurrence[]>()
  for (const o of list) {
    // Still going from last night: it belongs under today.
    const start = vnDay(o.start)
    const day = start < today ? today : start
    days.set(day, [...(days.get(day) ?? []), o])
  }
  return [...days].map(([day, items]) => ({ day, items }))
}

export function EventsBrowser({ events, renderedAt }: { events: EventOccurrence[]; renderedAt: number }) {
  const now = useNow(renderedAt)
  const urlType = useSyncExternalStore(subscribeNever, readType, () => null)
  const [picked, setPicked] = useState<EventCategory | 'all' | null>(null)
  const [when, setWhen] = useState<When>('any')
  const [free, setFree] = useState(false)
  const [view, setView] = useState<'list' | 'week'>('list')
  const [week, setWeek] = useState(0)
  const [pages, setPages] = useState(1)

  const category = picked ?? (isEventCategory(urlType) ? urlType : 'all')
  const today = vnDay(now)
  const whenDays = when === 'any' ? null
    : when === 'today' ? [today]
    : when === 'tomorrow' ? [addDays(today, 1)]
    : weekendDays(now)

  const shown = events.filter((o) => {
    if (o.end <= now) return false
    const start = vnDay(o.start)
    return (category === 'all' || o.category === category)
      && (!free || o.priceVnd === 0)
      && (!whenDays || whenDays.includes(start < today ? today : start))
  })
  const next = nextPerEvent(shown).slice(0, 5)
  const nextIds = new Set(next.map((o) => o.id))
  const days = groupByDay(shown.filter((o) => !nextIds.has(o.id)), today)

  const weekStart = addDays(today, week * 7)
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const byDay = new Map(groupByDay(shown, today).map((d) => [d.day, d.items]))
  const lastDay = shown.length ? vnDay(shown[shown.length - 1].start) : today
  const a = dayParts(weekDays[0])
  const b = dayParts(weekDays[6])
  const weekTitle = `${a.date}${a.month === b.month ? '' : ` ${a.month}`} – ${b.date} ${b.month}`

  const reset = () => { setPicked('all'); setWhen('any'); setFree(false); setWeek(0) }
  const pick = (c: EventCategory | 'all') => { setPicked(c); setPages(1); setWeek(0) }

  const scroller = '-mx-4 flex gap-2 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:px-0'

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-x-5 gap-y-3">
        <div role="group" aria-label="View" className="inline-flex rounded-[14px] bg-[#ECE9E1] p-1">
          {(['list', 'week'] as const).map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => setView(v)}
              className={clsx(
                'min-h-11 rounded-[10px] px-5 text-[15px] font-bold text-[#0E1E2B] focus-visible:outline-2 focus-visible:outline-[#0A3A5C]',
                view === v && 'bg-white shadow-[0_1px_2px_rgba(14,30,43,0.12)]'
              )}
            >
              {v === 'list' ? 'List' : 'Week'}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Day" className={clsx(scroller, 'max-w-[100vw]')}>
          {/* A week already shows its days, so the day filter only applies to the list. */}
          {view === 'list' && WHENS.map((w) => (
            <FilterChip key={w.id} on={when === w.id} onClick={() => { setWhen(w.id); setPages(1) }}>{w.label}</FilterChip>
          ))}
          <FilterChip on={free} onClick={() => { setFree(!free); setPages(1) }}>Free</FilterChip>
        </div>
      </div>

      <div role="group" aria-label="Type of event" className={clsx(scroller, 'mt-3')}>
        <FilterChip on={category === 'all'} onClick={() => pick('all')}>All types</FilterChip>
        {EVENT_CATEGORIES.map((c) => (
          <FilterChip key={c.slug} on={category === c.slug} onClick={() => pick(c.slug)} swatch={c.swatch}>{c.label}</FilterChip>
        ))}
      </div>

      {shown.length === 0 && (
        <div className="mt-9 rounded-[18px] border border-dashed border-[#CFC8B7] px-6 py-11 text-center">
          <h2 className="text-[24px] font-extrabold text-[#0E1E2B]">Nothing here yet</h2>
          <p className="mt-2 mb-5 text-[#4E5D68]">Try another type or day.</p>
          <Button variant="secondary" size="lg" onClick={reset}>Show all events</Button>
        </div>
      )}

      {view === 'list' && shown.length > 0 && (
        <>
          <h2 className={clsx(H2, 'mt-11 mb-5')}>Up next</h2>
          <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {next.map((o, i) => (
              <PosterLink
                key={o.id}
                event={o}
                now={now}
                big={i === 0}
                className={i === 0 ? 'col-span-2 lg:row-span-2' : undefined}
                sizes={i === 0 ? '(max-width: 1024px) 100vw, 590px' : '(max-width: 1024px) 50vw, 285px'}
              />
            ))}
          </div>

          {days.length > 0 && (
            <>
              <h2 className={clsx(H2, 'mt-[60px] mb-6')}>Coming up</h2>
              <ul className="flex flex-col gap-7">
                {days.slice(0, pages * DAYS_PER_PAGE).map(({ day, items }) => (
                  <li key={day} className="grid grid-cols-[76px_minmax(0,1fr)] gap-3 sm:grid-cols-[104px_minmax(0,1fr)] sm:gap-6">
                    <CalendarLeaf day={day} />
                    <ul className="self-start overflow-hidden rounded-[16px] border border-[#E7E4DC] bg-white">
                      {items.map((o) => (
                        <li key={o.id} className="border-b border-[#ECE9E1] last:border-b-0"><EventRow event={o} now={now} /></li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
              {days.length > pages * DAYS_PER_PAGE && (
                <div className="mt-8 text-center">
                  <Button variant="secondary" size="lg" onClick={() => setPages(pages + 1)}>Show more days</Button>
                </div>
              )}
            </>
          )}
        </>
      )}

      {view === 'week' && shown.length > 0 && (
        <>
          <div className="mt-10 mb-4 flex items-center justify-between gap-4">
            <h2 className={H2} aria-live="polite">{weekTitle}</h2>
            <span className="flex gap-2">
              <IconButton label="Previous week" variant="secondary" disabled={week === 0} onClick={() => setWeek(week - 1)}><ChevronLeftIcon /></IconButton>
              <IconButton label="Next week" variant="secondary" disabled={addDays(weekStart, 7) > lastDay} onClick={() => setWeek(week + 1)}><ChevronRightIcon /></IconButton>
            </span>
          </div>
          <div className="-mx-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:px-0">
            <ul className="grid min-w-[1090px] grid-cols-7 gap-2.5">
              {weekDays.map((day) => {
                const p = dayParts(day)
                return (
                  <li key={day} className="min-h-[360px] overflow-hidden rounded-[6px_6px_14px_14px] border border-[#E7E4DC] bg-white">
                    <div className={clsx('h-2', p.weekend ? 'bg-[#C9432C]' : 'bg-[#0F6E56]')} />
                    <p className="border-b border-dashed border-[#CFC8B7] px-3 py-2.5 text-sm font-bold text-[#0E1E2B]">
                      {day === today ? 'Today' : p.weekdayShort}
                      <span className={clsx('block text-[30px] font-extrabold leading-[1.1] tracking-[-0.03em] tabular-nums', p.weekend && 'text-[#C9432C]')}>{p.date}</span>
                    </p>
                    <ul className="flex flex-col gap-2 p-2">
                      {(byDay.get(day) ?? []).map((o) => (
                        <li key={o.id}>
                          <Link
                            href={eventPath(o.slug)}
                            className="block rounded-[10px] p-2.5 text-sm font-bold leading-snug [overflow-wrap:anywhere] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C]"
                            style={{ background: EVENT_CATEGORY[o.category].bg, color: EVENT_CATEGORY[o.category].fg }}
                          >
                            <span className="block font-extrabold tabular-nums">{vnTime(o.start)}{statusNote(o) && ` · ${statusNote(o)}`}</span>
                            {o.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                )
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  )
}
