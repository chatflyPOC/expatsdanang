'use client'
import { useEffect, useRef, useState } from 'react'
import { clsx } from 'clsx'
import { CalendarIcon, CheckIcon, ShareIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'
import {
  formatDayLong, formatDayShort, googleCalendarUrl, isOnNow, vnDay, whenLabel,
  type CalendarEntry, type EventOccurrence,
} from '@/lib/events'
import { PosterLink } from './EventBits'
import { useNow } from './useNow'

interface DateState { start: number; end: number; soldOut: boolean; cancelled: boolean }

/** The strip above the title: which date, and whether it is tonight, full or off. */
export function EventStatusBand({ date, renderedAt }: { date: DateState; renderedAt: number }) {
  const now = useNow(renderedAt)
  const over = date.end <= now
  const day = formatDayShort(vnDay(date.start))
  const label = whenLabel(date, now)
  const status = over ? 'This event has ended'
    : date.cancelled ? 'Cancelled'
    : date.soldOut ? 'Full'
    : label === day ? null : label
  return (
    <p
      className={clsx(
        'flex justify-between gap-4 px-5 py-3 text-[15px] font-bold text-white',
        over ? 'bg-[#5B6B76]' : date.cancelled || date.soldOut || isOnNow(date, now) ? 'bg-[#B93A24]' : 'bg-[#0F6E56]'
      )}
    >
      <span>{formatDayLong(vnDay(date.start))}</span>
      {status && <span>{status}</span>}
    </p>
  )
}

export function AddToCalendar({ entry, icsHref }: { entry: CalendarEntry; icsHref: string }) {
  const [open, setOpen] = useState(false)
  const box = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    const onDown = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false) }
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])
  const item = 'flex min-h-11 items-center rounded-[10px] px-3 text-[15px] font-semibold text-[#0E1E2B] hover:bg-[#F4F2EC] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C]'
  return (
    <div ref={box} className="relative">
      <Button variant="secondary" size="lg" block aria-expanded={open} onClick={() => setOpen(!open)} className="!px-3 !text-[15px]">
        <CalendarIcon /> Add to calendar
      </Button>
      {open && (
        <div className="absolute inset-x-0 top-full z-10 mt-1.5 min-w-[210px] rounded-[14px] border border-[#E7E4DC] bg-white p-1.5 shadow-[0_14px_36px_-14px_rgba(14,30,43,0.35)]">
          <a className={item} href={googleCalendarUrl(entry)} target="_blank" rel="noopener noreferrer" onClick={() => setOpen(false)}>Google Calendar</a>
          <a className={item} href={icsHref} onClick={() => setOpen(false)}>Apple or Outlook</a>
        </div>
      )}
    </div>
  )
}

export function ShareButton({ title, url }: { title: string; url: string }) {
  const [copied, setCopied] = useState(false)
  async function share() {
    if (navigator.share) {
      // Closing the share sheet rejects the promise; that is not an error.
      await navigator.share({ title, url }).catch(() => {})
      return
    }
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      window.prompt('Copy this link', url)
    }
  }
  return (
    <Button variant="secondary" size="lg" block onClick={share} className="!px-3 !text-[15px]">
      {copied ? <CheckIcon /> : <ShareIcon />} <span aria-live="polite">{copied ? 'Link copied' : 'Share'}</span>
    </Button>
  )
}

/** Four posters: a row on a desktop, a sideways strip on a phone. */
export function PosterStrip({ events, renderedAt }: { events: EventOccurrence[]; renderedAt: number }) {
  const now = useNow(renderedAt)
  const live = events.filter((e) => e.end > now).slice(0, 4)
  return (
    <div className="-mx-4 flex gap-3 overflow-x-auto px-4 py-1 [scrollbar-width:none] sm:mx-0 sm:px-0 md:grid md:grid-cols-4 md:gap-5 md:overflow-visible">
      {live.map((e) => <PosterLink key={e.id} event={e} now={now} className="shrink-0 basis-[66%] sm:basis-[40%]" />)}
    </div>
  )
}
