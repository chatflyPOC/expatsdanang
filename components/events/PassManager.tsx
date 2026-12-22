'use client'
import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { clsx } from 'clsx'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { ArrowRightIcon, ChevronDownIcon, ChevronLeftIcon, ExternalIcon, InfoIcon } from '@/components/icons'
import { Button, ButtonLink } from '@/components/ui/Button'
import { FormError } from '@/components/advertise/FormParts'
import { applyServerIssues } from '@/components/advertise/submit'
import { EMPTY_EVENT, checkEventDates, eventPromiseSchema, eventSchema, type EventRowFields } from '@/lib/event-form'
import {
  EVENT_MAX_DAYS_AHEAD, EVENT_REVIEW_TIME, dateCount, eventPath, formatDayLong, formatDayShort, formatTimeRange, vnDay, vnTime,
} from '@/lib/events'
import type { EventDate, PassEvent } from '@/lib/events-server'
import { CalendarHoles, SHEET } from './EventBits'
import { EventFields, EventPreview } from './EventFields'
import { EventPromises } from './EventOrderForm'
import { useNow } from './useNow'

export interface PassView {
  token: string
  hostName: string
  total: number
  used: number
  expiresAt: number
  blocked: boolean
}

type Screen = { mode: 'list' } | { mode: 'new' | 'copy' | 'edit'; event?: PassEvent }

const formSchema = z.object({ data: eventSchema, promise: eventPromiseSchema })
type FormIn = z.input<typeof formSchema>
type FormOut = z.output<typeof formSchema>

class PassError extends Error {
  constructor(message: string, readonly issues: { path: string; message: string }[] = []) {
    super(message)
  }
}

async function post(token: string, body: object) {
  const res = await fetch(`/api/events/pass/${token}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new PassError(json.error || 'Something went wrong. Please try again.', json.issues)
  return json
}

/** Dates of an event that can still be moved. */
const openDates = (event: PassEvent, now: number) => event.dates.filter((d) => !d.cancelled && d.start > now)

export function PassManager({ pass, events, renderedAt }: { pass: PassView; events: PassEvent[]; renderedAt: number }) {
  const router = useRouter()
  const now = useNow(renderedAt)
  const [screen, setScreen] = useState<Screen>({ mode: 'list' })
  const [saved, setSaved] = useState<string | null>(null)
  const top = useRef<HTMLDivElement>(null)

  const left = pass.total - pass.used
  const expired = pass.expiresAt <= now
  const canPost = left > 0 && !expired && !pass.blocked

  function go(next: Screen, message: string | null = null) {
    setScreen(next)
    setSaved(message)
    top.current?.scrollIntoView({ block: 'start' })
  }

  if (screen.mode !== 'list') {
    return (
      <div ref={top} className="scroll-mt-24">
        <PassEventForm
          key={`${screen.mode}-${screen.event?.id ?? ''}`}
          token={pass.token}
          hostName={pass.hostName}
          left={left}
          mode={screen.mode}
          event={screen.event}
          now={now}
          onBack={() => go({ mode: 'list' })}
          onSaved={(message) => {
            go({ mode: 'list' }, message)
            router.refresh()
          }}
        />
      </div>
    )
  }

  return (
    <div ref={top} className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-1.5 font-bold text-[#0F6E56]">Year pass</p>
          <h1 className="font-display text-[32px] font-extrabold leading-[1.05] tracking-[-0.035em] text-[#0E1E2B] [overflow-wrap:anywhere] sm:text-[46px]">{pass.hostName}</h1>
        </div>
        {canPost ? (
          <Button size="lg" onClick={() => go({ mode: 'new' })}>Post an event <ArrowRightIcon /></Button>
        ) : !pass.blocked && (
          <ButtonLink size="lg" href="/advertise/event?plan=pass">Get another year pass <ArrowRightIcon /></ButtonLink>
        )}
      </div>

      {saved && <p role="status" className="mt-6 rounded-xl border border-[#B6E5D4] bg-[#E1F5EE] px-4 py-3 font-semibold text-[#0B4D3C]">{saved}</p>}
      {pass.blocked && (
        <p className="mt-6 rounded-xl border border-[#F3C4C4] bg-[#FDF3F3] px-4 py-3 text-[#B42318]">
          This pass is on hold, so you cannot post or change events. Message us to sort it out.
        </p>
      )}

      <section aria-label="Dates left" className={clsx(SHEET, 'mt-7')}>
        <div className="bg-[#0F6E56] py-[9px]"><CalendarHoles className="bg-[#FBFAF6]" /></div>
        <div className="grid items-center gap-6 p-5 md:grid-cols-[260px_minmax(0,1fr)] md:gap-9 md:p-7">
          <p>
            <span className="block text-[88px] font-extrabold leading-[0.9] tracking-[-0.05em] tabular-nums">{left}</span>
            <strong className="mt-2.5 block text-lg font-bold">{left === 1 ? 'date' : 'dates'} left of {pass.total}</strong>
            <span className="text-[15px] text-[#4E5D68]">
              {expired ? 'Expired on' : 'Valid until'} {formatDayLong(vnDay(pass.expiresAt))} {vnDay(pass.expiresAt).slice(0, 4)}
            </span>
          </p>
          <div aria-hidden="true" className="grid grid-cols-10 gap-1.5 md:grid-cols-[repeat(17,minmax(0,1fr))] md:gap-2.5">
            {Array.from({ length: pass.total }, (_, i) => (
              <span key={i} className={clsx('aspect-square rounded-full border-2', i < pass.used ? 'border-[#0F6E56] bg-[#0F6E56]' : 'border-[#B9B2A1]')} />
            ))}
          </div>
        </div>
      </section>

      <h2 className="mt-14 mb-4 font-display text-[26px] font-extrabold tracking-[-0.03em] text-[#0E1E2B] sm:text-[36px]">Your events</h2>
      {events.length === 0 ? (
        <p className="rounded-[16px] border border-dashed border-[#CFC8B7] px-6 py-10 text-center text-[#4E5D68]">
          No events yet. Post your first one and we check it within {EVENT_REVIEW_TIME}.
        </p>
      ) : (
        <ul className="overflow-hidden rounded-[16px] border border-[#E7E4DC] bg-white">
          {events.map((e) => (
            <li key={e.id} className="border-b border-[#ECE9E1] last:border-b-0">
              <PassEventRow
                event={e}
                now={now}
                token={pass.token}
                locked={pass.blocked}
                onEdit={() => go({ mode: 'edit', event: e })}
                onCopy={canPost ? () => go({ mode: 'copy', event: e }) : undefined}
              />
            </li>
          ))}
        </ul>
      )}
      <p className="mt-4 flex gap-2.5 text-sm leading-relaxed text-[#4E5D68]">
        <InfoIcon size={20} className="shrink-0" />
        <span>
          Anyone with this link can post from your pass, so share it only with your team. Each date uses one of your {pass.total}.
          If we do not approve an event, you get its dates back. Dates you cancel yourself stay used.
        </span>
      </p>
    </div>
  )
}

function eventState(e: PassEvent, now: number): { label: string; tone: string } {
  if (e.status === 'rejected') return { label: 'Not approved', tone: 'text-[#B42318]' }
  if (e.status === 'hidden') return { label: 'Taken down', tone: 'text-[#B42318]' }
  const ahead = e.dates.filter((d) => d.end > now)
  if (ahead.length === 0) return { label: 'Ended', tone: 'text-[#5B6B76]' }
  if (ahead.every((d) => d.cancelled)) return { label: 'Cancelled', tone: 'text-[#B42318]' }
  if (e.status === 'pending') return { label: 'In review', tone: 'text-[#8A5A0B]' }
  if (e.pending_changes) return { label: 'Changes in review', tone: 'text-[#8A5A0B]' }
  return { label: 'Published', tone: 'text-[#0F6E56]' }
}

function whenText(dates: EventDate[], now: number): string {
  const live = dates.filter((d) => !d.cancelled && d.end > now)
  const d = live[0] ?? dates[dates.length - 1]
  const text = `${formatDayShort(vnDay(d.start))}, ${vnTime(d.start)}`
  return live.length > 1 ? `${text} and ${live.length - 1} more` : text
}

function PassEventRow({ event, now, token, locked, onEdit, onCopy }: {
  event: PassEvent
  now: number
  token: string
  locked: boolean
  onEdit: () => void
  onCopy?: () => void
}) {
  const router = useRouter()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const state = eventState(event, now)
  const active = event.status === 'pending' || event.status === 'published'
  const ahead = event.dates.filter((d) => d.end > now)

  async function setDate(d: EventDate, set: 'full' | 'open' | 'cancelled') {
    const day = formatDayLong(vnDay(d.start))
    if (set === 'cancelled' && !window.confirm(`Cancel ${day}? The page will say it is cancelled. This cannot be undone, and the date stays used.`)) return
    setBusy(d.id)
    setError(null)
    try {
      await post(token, { action: 'date', date_id: d.id, set })
      router.refresh()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Something went wrong')
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="px-4 py-4 text-[#0E1E2B] sm:px-5">
      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
        <div className="min-w-0 flex-[1_1_260px]">
          <p className="text-[17px] font-bold leading-snug [overflow-wrap:anywhere]">{event.title}</p>
          <p className="text-sm text-[#4E5D68]">{whenText(event.dates, now)}</p>
        </div>
        <p className={clsx('w-[132px] text-sm font-bold', state.tone)}>{state.label}</p>
        <div className="flex flex-wrap gap-2">
          {event.status === 'published' && (
            <ButtonLink href={eventPath(event.slug)} external size="sm" variant="secondary">View <ExternalIcon /></ButtonLink>
          )}
          {active && !locked && openDates(event, now).length > 0 && <Button size="sm" variant="secondary" onClick={onEdit}>Edit</Button>}
          {onCopy && <Button size="sm" variant="secondary" onClick={onCopy}>Copy as new</Button>}
          {active && !locked && ahead.length > 0 && (
            <Button size="sm" variant="secondary" aria-expanded={open} onClick={() => setOpen(!open)}>
              Dates <ChevronDownIcon className={clsx('transition-transform', open && 'rotate-180')} />
            </Button>
          )}
        </div>
      </div>
      {event.status === 'rejected' && event.decision_note && (
        <p className="mt-2 whitespace-pre-line text-sm text-[#3E4E59]"><strong>Why:</strong> {event.decision_note}</p>
      )}
      {open && (
        <ul className="mt-3 divide-y divide-[#ECE9E1] rounded-xl border border-[#ECE9E1]">
          {ahead.map((d) => (
            <li key={d.id} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-2.5 text-[15px]">
              <span className={clsx(d.cancelled && 'line-through decoration-[#B42318]')}>
                <strong className="font-bold">{formatDayShort(vnDay(d.start))}</strong> {formatTimeRange(d.start, d.end)}
              </span>
              {d.cancelled ? <span className="text-sm font-bold text-[#B42318]">Cancelled</span> : (
                <span className="flex gap-2">
                  <Button size="sm" variant="ghost" disabled={busy === d.id} onClick={() => setDate(d, d.soldOut ? 'open' : 'full')}>
                    {d.soldOut ? 'Places again' : 'Mark as full'}
                  </Button>
                  <Button size="sm" variant="ghost" disabled={busy === d.id} className="!text-[#B42318]" onClick={() => setDate(d, 'cancelled')}>Cancel date</Button>
                </span>
              )}
            </li>
          ))}
        </ul>
      )}
      {error && <p role="alert" className="mt-2 text-sm text-[#B42318]">{error}</p>}
    </div>
  )
}

/** The saved row back into form values, on the given dates. */
export function toFormData(e: EventRowFields, dates: { start: number; end: number }[]) {
  return {
    title: e.title,
    category: e.category,
    description: e.description,
    dates: dates.length ? dates.map((d) => vnDay(d.start)) : [''],
    start_time: dates[0] ? vnTime(dates[0].start) : EMPTY_EVENT.start_time,
    end_time: dates[0] ? vnTime(dates[0].end) : EMPTY_EVENT.end_time,
    venue: e.venue,
    district: e.district as FormIn['data']['district'],
    maps_url: e.maps_url,
    price_vnd: e.price_vnd,
    price_note: e.price_note ?? '',
    languages: e.languages as FormIn['data']['languages'],
    solo_friendly: e.solo_friendly,
    host_name: e.host_name,
    contact: e.contact_url ?? '',
    poster_url: e.poster_url ?? '',
    source_url: e.source_url ?? '',
  }
}

function PassEventForm({ token, hostName, left, mode, event, now, onBack, onSaved }: {
  token: string
  hostName: string
  left: number
  mode: 'new' | 'copy' | 'edit'
  event?: PassEvent
  now: number
  onBack: () => void
  onSaved: (message: string) => void
}) {
  // Fixed when the form opens: the dates being moved must not change underneath it.
  const [start] = useState(() => {
    if (!event) return { ids: [] as string[], data: { ...EMPTY_EVENT, host_name: hostName } as Partial<FormIn['data']> }
    if (mode === 'copy') {
      const last = event.dates[event.dates.length - 1]
      return { ids: [], data: { ...toFormData(event, [last]), dates: [''] } }
    }
    // Carry on from an edit that is still in review, not from the older published text.
    const pending = event.pending_changes
    const dates = openDates(event, now)
    const moved = new Map((pending?.dates ?? []).map((d) => [d.id, { start: Date.parse(d.starts_at), end: Date.parse(d.ends_at) }]))
    return { ids: dates.map((d) => d.id), data: toFormData(pending?.event ?? event, dates.map((d) => moved.get(d.id) ?? d)) }
  })
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const editing = mode === 'edit'
  const form = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(formSchema) as Resolver<FormIn, unknown, FormOut>,
    defaultValues: {
      data: start.data,
      promise: editing ? { details_ok: true, permits_ok: true } : {},
    } as Partial<FormIn> as never,
  })
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [])

  async function onSubmit({ data, promise }: FormOut) {
    const problem = checkEventDates(data, now, { isNew: !editing })
    if (problem) {
      form.setError('data.dates', { message: problem })
      setError(problem)
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      if (editing) {
        const { review } = await post(token, { action: 'update', event_id: event!.id, date_ids: start.ids, data })
        onSaved(review
          ? `Changes sent. The current version stays up until we have checked them, usually within ${EVENT_REVIEW_TIME}.`
          : 'Changes saved. The event is still in review.')
      } else {
        const res = await post(token, { action: 'create', data, promise })
        onSaved(`Event sent. We check it within ${EVENT_REVIEW_TIME} and email you. You have ${dateCount(res.left)} left.`)
      }
    } catch (err) {
      if (err instanceof PassError) applyServerIssues(form, err.issues)
      setError(err instanceof Error ? err.message : 'Something went wrong')
      setSubmitting(false)
    }
  }

  return (
    <div>
      <Button variant="ghost" onClick={onBack} className="-ml-3"><ChevronLeftIcon /> Back to your pass</Button>
      <h1 ref={heading} tabIndex={-1} className="mt-2 mb-7 font-display text-[32px] font-extrabold leading-[1.05] tracking-[-0.035em] text-[#0E1E2B] outline-none sm:text-[46px]">
        {editing ? 'Edit your event' : 'Post an event'}
      </h1>
      <form
        onSubmit={form.handleSubmit(onSubmit, () => setError('Some fields need attention. See the messages in red.'))}
        noValidate
        className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-11"
      >
        <div className="min-w-0 rounded-[22px] border border-[#E7E4DC] bg-white p-5 sm:p-7">
          <EventFields
            form={form}
            now={now}
            lockDates={editing}
            dateNote={editing
              ? 'You can move these dates. To add one, copy the event as new.'
              : `Each date uses one of your ${dateCount(left)} left. Up to ${EVENT_MAX_DAYS_AHEAD} days ahead.`}
          />
          {!editing && <div className="mt-6 space-y-4 border-t border-[#EFECE4] pt-6"><EventPromises form={form} /></div>}
        </div>
        <aside className="space-y-5 lg:sticky lg:top-24">
          <EventPreview form={form} />
          <div className="space-y-4 rounded-[18px] border border-[#E7E4DC] bg-white p-5">
            <FormError message={error} />
            <Button type="submit" size="lg" block loading={submitting}>{editing ? 'Save changes' : 'Send for review'}</Button>
          </div>
        </aside>
      </form>
    </div>
  )
}
