'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useForm, type Resolver } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { clsx } from 'clsx'
import { ArrowLeft, ChevronDown, Copy, ExternalLink, Loader2, Plus, RefreshCw } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { EventFields, EventPreview } from '@/components/events/EventFields'
import { toFormData } from '@/components/events/PassManager'
import { applyServerIssues } from '@/components/advertise/submit'
import { EMPTY_EVENT, editorialEventSchema, eventSchema, type EventRowFields } from '@/lib/event-form'
import {
  EVENT_CATEGORY, EVENT_REVIEW_TIME, eventPath, formatDayShort, formatEventPrice, formatTimeRange, vnDay, vnTime, type EventStatus,
} from '@/lib/events'
import type { EventDateRow, PendingChanges } from '@/lib/events-server'

type EventRow = EventRowFields & {
  id: string
  created_at: string
  updated_at: string
  slug: string
  source: 'host' | 'editorial'
  status: EventStatus
  decision_note: string | null
  pending_changes: PendingChanges | null
  event_dates: EventDateRow[]
  event_passes: { host_name: string; contact_name: string; contact_email: string; contact_phone: string | null } | null
}

interface PassRow {
  id: string
  token: string
  host_name: string
  contact_email: string
  total_uses: number
  used_uses: number
  expires_at: string
  status: 'active' | 'blocked'
}

type Filter = 'review' | 'upcoming' | 'past' | 'hidden' | 'rejected' | 'passes'

const FILTERS: { id: Filter; label: string }[] = [
  { id: 'review', label: 'To review' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'past', label: 'Past' },
  { id: 'hidden', label: 'Hidden' },
  { id: 'rejected', label: 'Not approved' },
  { id: 'passes', label: 'Year passes' },
]

const btn = 'text-xs font-medium px-3 py-1.5 rounded-full transition-colors disabled:opacity-50 inline-flex items-center gap-1'
const outline = 'border border-[#D1D5DB] text-gray-600 hover:bg-gray-50'
const green = 'bg-[#1D9E75] text-white hover:bg-[#0F6E56]'
const red = 'border border-red-200 text-red-600 hover:bg-red-50'

const needsReview = (e: EventRow) => e.status === 'pending' || !!e.pending_changes
const sorted = (dates: EventDateRow[]) => [...dates].sort((a, b) => a.starts_at.localeCompare(b.starts_at))
const isPast = (d: { ends_at: string }, now: number) => Date.parse(d.ends_at) <= now
const allPast = (e: EventRow, now: number) => e.event_dates.every((d) => isPast(d, now))
const dateText = (d: { starts_at: string; ends_at: string }) =>
  `${formatDayShort(vnDay(Date.parse(d.starts_at)))}, ${formatTimeRange(Date.parse(d.starts_at), Date.parse(d.ends_at))}`

/** When it is next on, for sorting: the soonest is the most urgent to review. */
function nextStart(e: EventRow, now: number): number {
  const dates = sorted(e.event_dates)
  return Date.parse((dates.find((d) => !isPast(d, now)) ?? dates[dates.length - 1])?.starts_at ?? e.created_at)
}

class ApiError extends Error {
  constructor(message: string, readonly issues: { path: string; message: string }[] = []) {
    super(message)
  }
}

async function api(path: string, method: string, body?: object) {
  const res = await fetch(`/api/admin/events${path}`, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(json.error || `Failed (${res.status})`, json.issues)
  return json as { emailed?: boolean; path?: string }
}

export function EventsTab() {
  const supabase = useMemo(() => createClient(), [])
  const [rows, setRows] = useState<EventRow[]>([])
  const [passes, setPasses] = useState<PassRow[]>([])
  const [now, setNow] = useState(0)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('review')
  const [open, setOpen] = useState<string | null>(null)
  const [form, setForm] = useState<{ event?: EventRow } | null>(null)
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const [events, passRows] = await Promise.all([
      supabase
        .from('events')
        .select('*, event_dates(*), event_passes(host_name, contact_name, contact_email, contact_phone)')
        .order('created_at', { ascending: false })
        .limit(500),
      supabase
        .from('event_passes')
        .select('id, token, host_name, contact_email, total_uses, used_uses, expires_at, status')
        .order('created_at', { ascending: false }),
    ])
    const error = events.error ?? passRows.error
    setLoadError(error ? error.message : null)
    if (!error) {
      setRows((events.data as EventRow[]) ?? [])
      setPasses((passRows.data as PassRow[]) ?? [])
    }
    setNow(Date.now())
    setLoading(false)
  }, [supabase])

  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch, same as the other admin tabs
  useEffect(() => { load() }, [load])

  const lists = useMemo(() => {
    const by = (fn: (e: EventRow) => boolean) => rows.filter(fn).sort((a, b) => nextStart(a, now) - nextStart(b, now))
    return {
      review: by(needsReview),
      upcoming: by((e) => e.status === 'published' && !allPast(e, now)),
      past: by((e) => e.status === 'published' && allPast(e, now)).reverse(),
      hidden: by((e) => e.status === 'hidden'),
      rejected: by((e) => e.status === 'rejected').reverse(),
    }
  }, [rows, now])
  const count = (f: Filter) => (f === 'passes' ? passes.length : lists[f].length)
  const visible = filter === 'passes' ? [] : lists[filter]

  if (form) {
    return (
      <EventForm
        event={form.event}
        onClose={() => setForm(null)}
        onSaved={(text) => {
          setForm(null)
          setBanner({ ok: true, text })
          load()
        }}
      />
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={clsx('text-xs px-3 py-1.5 rounded-full border transition-colors',
              filter === f.id ? 'bg-[#1D9E75] text-white border-[#1D9E75]' : 'border-[#D1D5DB] text-gray-600 hover:bg-gray-50')}
          >
            {f.label} <span className="opacity-70">({count(f.id)})</span>
          </button>
        ))}
        <button onClick={load} className="ml-auto text-xs text-gray-500 hover:text-[#1D9E75] flex items-center gap-1"><RefreshCw size={12} /> Reload</button>
        <button onClick={() => setForm({})} className={clsx(btn, green)}><Plus size={13} /> Add event</button>
      </div>

      <p className="text-xs text-gray-500">
        Events posted from a year pass wait here, soonest first; hosts are promised an answer within {EVENT_REVIEW_TIME}.
        Single paid events wait under Paid submissions until you publish them. “Add event” is for events the team found itself:
        free, live at once, and labelled as added by us with a link to the source.
      </p>

      {banner && (
        <div className={clsx('flex items-start gap-3 text-sm rounded-lg p-3', banner.ok ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800')}>
          <p className="flex-1">{banner.text}</p>
          <button onClick={() => setBanner(null)} className="text-xs opacity-70 hover:opacity-100">Dismiss</button>
        </div>
      )}
      {loadError && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
          {loadError}. If the table is missing, apply supabase/migrations/014_events.sql.
        </p>
      )}

      {loading && rows.length === 0 && passes.length === 0 ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : filter === 'passes' ? (
        <Passes rows={passes} now={now} onError={(text) => setBanner({ ok: false, text })} reload={load} />
      ) : visible.length === 0 ? (
        <p className="text-sm text-gray-400 bg-white border border-[#edf0f5] rounded-xl p-6 text-center">Nothing here.</p>
      ) : (
        <div className="bg-white rounded-xl border border-[#edf0f5] shadow-sm divide-y divide-[#edf0f5]">
          {visible.map((e) => {
            const start = nextStart(e, now)
            return (
              <div key={e.id}>
                <button onClick={() => setOpen(open === e.id ? null : e.id)} className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50">
                  <span className="size-3 rounded flex-none" style={{ background: EVENT_CATEGORY[e.category].swatch }} />
                  <span className="text-xs text-gray-500 w-28 flex-none tabular-nums">{formatDayShort(vnDay(start))} {vnTime(start)}</span>
                  <span className="flex-1 min-w-0">
                    <span className="block text-sm font-medium text-gray-900 truncate">{e.title}</span>
                    <span className="block text-xs text-gray-400 truncate">{e.host_name} · {e.venue}, {e.district_label}</span>
                  </span>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full flex-none bg-gray-100 text-gray-600">
                    {e.source === 'editorial' ? 'Added by us' : e.event_passes ? 'Year pass' : 'Paid'}
                  </span>
                  {e.pending_changes && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full flex-none bg-amber-100 text-amber-700">Edited</span>}
                  <ChevronDown size={15} className={clsx('text-gray-400 transition-transform flex-none', open === e.id && 'rotate-180')} />
                </button>
                {open === e.id && (
                  <Detail
                    e={e}
                    now={now}
                    onEdit={() => setForm({ event: e })}
                    onDone={(b) => { setBanner(b); load() }}
                  />
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function Item({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <dt className="text-gray-400 w-24 flex-none">{k}</dt>
      <dd className="text-gray-800 min-w-0 break-words">{v}</dd>
    </div>
  )
}

const Url = ({ href }: { href: string | null }) => href
  ? <a className="text-[#1AA5D8] hover:underline break-all" href={href} target="_blank" rel="noreferrer">{href}</a>
  : <>—</>

function Fields({ e, dates }: { e: EventRowFields; dates: { starts_at: string; ends_at: string }[] }) {
  return (
    <div className="space-y-2 text-sm">
      {e.poster_url && (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of an uploaded poster
        <a href={e.poster_url} target="_blank" rel="noreferrer"><img src={e.poster_url} alt="Poster" className="h-40 rounded-md border border-[#edf0f5]" /></a>
      )}
      <dl className="space-y-1.5">
        <Item k="Event" v={e.title} />
        <Item k="Type" v={EVENT_CATEGORY[e.category].label} />
        <Item k="Dates" v={dates.map(dateText).join('; ')} />
        <Item k="Venue" v={`${e.venue}, ${e.district_label}`} />
        <Item k="Maps" v={<Url href={e.maps_url} />} />
        <Item k="Price" v={`${formatEventPrice(e.price_vnd)}${e.price_note ? ` (${e.price_note})` : ''}`} />
        <Item k="Languages" v={`${e.languages.join(', ')}${e.solo_friendly ? ' · easy to join alone' : ''}`} />
        <Item k="Host" v={e.host_name} />
        <Item k="Contact" v={<Url href={e.contact_url} />} />
        {e.source_url && <Item k="Source" v={<Url href={e.source_url} />} />}
        <Item k="About" v={<span className="whitespace-pre-line">{e.description}</span>} />
      </dl>
    </div>
  )
}

function Detail({ e, now, onEdit, onDone }: {
  e: EventRow
  now: number
  onEdit: () => void
  onDone: (banner: { ok: boolean; text: string }) => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showReject, setShowReject] = useState(false)
  const [note, setNote] = useState('')
  const dates = sorted(e.event_dates)
  const email = e.event_passes?.contact_email

  async function run(body: object, done: string, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return
    setBusy(true)
    setError(null)
    try {
      const { emailed } = await api(`/${e.id}`, 'PATCH', body)
      onDone(emailed === false
        ? { ok: false, text: `${done} The email to ${email} could not be sent, so tell the host yourself.` }
        : { ok: true, text: emailed ? `${done} ${email} was emailed.` : done })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed')
      setBusy(false)
    }
  }
  async function remove() {
    if (!window.confirm(`Delete “${e.title}” for good?`)) return
    setBusy(true)
    try {
      await api(`/${e.id}`, 'DELETE')
      onDone({ ok: true, text: `“${e.title}” was deleted.` })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed')
      setBusy(false)
    }
  }

  return (
    <div className="px-4 pb-5 pt-1 bg-[#fafbfc] space-y-4">
      <div className={clsx('grid gap-4', e.pending_changes && 'lg:grid-cols-2')}>
        <div className="bg-white border border-[#edf0f5] rounded-lg p-3">
          {e.pending_changes && <p className="text-xs font-semibold text-gray-500 mb-2">On the site now</p>}
          <Fields e={e} dates={dates} />
        </div>
        {e.pending_changes && (
          <div className="bg-white border border-amber-200 rounded-lg p-3">
            <p className="text-xs font-semibold text-amber-700 mb-2">What the host wants instead</p>
            <Fields e={e.pending_changes.event} dates={e.pending_changes.dates} />
            <div className="flex flex-wrap gap-2 mt-3">
              <button disabled={busy} onClick={() => run({ action: 'apply_changes', seen: e.updated_at }, 'Changes are live.')} className={clsx(btn, green)}>Approve changes</button>
              <button disabled={busy} onClick={() => run({ action: 'discard_changes' }, 'Changes discarded.', 'Discard these changes? The host is not emailed, so tell them why.')} className={clsx(btn, outline)}>Discard</button>
            </div>
          </div>
        )}
      </div>

      {e.event_passes && (
        <p className="text-xs text-gray-500">
          Posted from the year pass of {e.event_passes.host_name}: {e.event_passes.contact_name}, {email}, {e.event_passes.contact_phone ?? 'no phone'}
        </p>
      )}
      {e.decision_note && <p className="text-sm text-gray-700"><strong>Reason sent:</strong> {e.decision_note}</p>}

      <div className="bg-white border border-[#edf0f5] rounded-lg p-3 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          {e.status === 'pending' && (
            <>
              <button disabled={busy} onClick={() => run({ action: 'publish', seen: e.updated_at }, `“${e.title}” is live.`)} className={clsx(btn, green)}>
                {busy && <Loader2 size={12} className="animate-spin" />} Approve and publish
              </button>
              <button disabled={busy} onClick={() => setShowReject(!showReject)} className={clsx(btn, red)}>Reject…</button>
            </>
          )}
          {e.status === 'published' && (
            <a href={eventPath(e.slug)} target="_blank" rel="noreferrer" className={clsx(btn, outline)}>View <ExternalLink size={12} /></a>
          )}
          {e.status !== 'rejected' && <button disabled={busy} onClick={onEdit} className={clsx(btn, outline)}>Edit</button>}
          {e.status === 'published' && (
            <button disabled={busy} onClick={() => run({ action: 'hide' }, `“${e.title}” is off the site.`, 'Take this event off the site? Its page will no longer open. The host is not emailed.')} className={clsx(btn, red)}>Hide</button>
          )}
          {e.status === 'hidden' && <button disabled={busy} onClick={() => run({ action: 'show' }, `“${e.title}” is back on the site.`)} className={clsx(btn, green)}>Show again</button>}
          {e.source === 'editorial' && <button disabled={busy} onClick={remove} className={clsx(btn, red)}>Delete</button>}
        </div>

        {showReject && (
          <div className="space-y-2">
            <textarea
              value={note}
              onChange={(ev) => setNote(ev.target.value)}
              rows={3}
              placeholder="Reason, in English. The host sees this in the email and on their pass page."
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75]"
            />
            <button disabled={busy || !note.trim()} onClick={() => run({ action: 'reject', note }, `Rejected. The pass has its ${dates.length} back.`)} className={clsx(btn, 'bg-red-600 text-white hover:bg-red-700')}>Send rejection</button>
          </div>
        )}

        {e.status === 'published' && dates.some((d) => !isPast(d, now)) && (
          <ul className="divide-y divide-[#edf0f5] text-sm">
            {dates.filter((d) => !isPast(d, now)).map((d) => (
              <li key={d.id} className="flex flex-wrap items-center gap-2 py-2">
                <span className={clsx('flex-1 min-w-40', d.status === 'cancelled' && 'line-through text-gray-400')}>{dateText(d)}</span>
                {d.status === 'cancelled' ? (
                  <button disabled={busy} onClick={() => run({ action: 'date', date_id: d.id, set: 'scheduled' }, 'The date is back on.')} className={clsx(btn, outline)}>Undo cancel</button>
                ) : (
                  <>
                    <button disabled={busy} onClick={() => run({ action: 'date', date_id: d.id, set: d.sold_out ? 'open' : 'full' }, d.sold_out ? 'The date has places again.' : 'The date is marked full.')} className={clsx(btn, outline)}>
                      {d.sold_out ? 'Places again' : 'Mark full'}
                    </button>
                    <button disabled={busy} onClick={() => run({ action: 'date', date_id: d.id, set: 'cancelled' }, 'The date is marked cancelled.')} className={clsx(btn, red)}>Cancel date</button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    </div>
  )
}

function Passes({ rows, now, onError, reload }: { rows: PassRow[]; now: number; onError: (text: string) => void; reload: () => void }) {
  const supabase = useMemo(() => createClient(), [])
  const [copied, setCopied] = useState<string | null>(null)

  async function toggle(p: PassRow) {
    const next = p.status === 'active' ? 'blocked' : 'active'
    if (next === 'blocked' && !window.confirm(`Block ${p.host_name}? They can no longer post or change events. Events already on the site stay up.`)) return
    const { error } = await supabase.from('event_passes').update({ status: next }).eq('id', p.id)
    if (error) onError(error.message)
    reload()
  }
  async function copy(p: PassRow) {
    await navigator.clipboard.writeText(`${window.location.origin}/advertise/pass/${p.token}`).catch(() => {})
    setCopied(p.id)
    setTimeout(() => setCopied(null), 1500)
  }

  if (rows.length === 0) {
    return <p className="text-sm text-gray-400 bg-white border border-[#edf0f5] rounded-xl p-6 text-center">No year passes yet. One is created when you mark a pass order paid.</p>
  }
  return (
    <div className="bg-white rounded-xl border border-[#edf0f5] shadow-sm divide-y divide-[#edf0f5]">
      {rows.map((p) => (
        <div key={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3 text-sm">
          <span className="flex-1 min-w-48">
            <span className="block font-medium text-gray-900">{p.host_name}</span>
            <span className="block text-xs text-gray-400">{p.contact_email}</span>
          </span>
          <span className="text-xs text-gray-600 tabular-nums">{p.used_uses} of {p.total_uses} used</span>
          <span className={clsx('text-xs', Date.parse(p.expires_at) <= now ? 'text-red-600' : 'text-gray-500')}>until {formatDayShort(vnDay(Date.parse(p.expires_at)))} {p.expires_at.slice(0, 4)}</span>
          {p.status === 'blocked' && <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-100 text-red-600">Blocked</span>}
          <button onClick={() => copy(p)} className={clsx(btn, outline)}><Copy size={12} /> {copied === p.id ? 'Copied' : 'Copy link'}</button>
          <button onClick={() => toggle(p)} className={clsx(btn, p.status === 'active' ? red : outline)}>{p.status === 'active' ? 'Block' : 'Unblock'}</button>
        </div>
      ))}
    </div>
  )
}

const editorialForm = z.object({ data: editorialEventSchema })
const hostForm = z.object({ data: eventSchema })
type FormIn = z.input<typeof editorialForm>
type FormOut = z.output<typeof editorialForm>

function EventForm({ event, onClose, onSaved }: { event?: EventRow; onClose: () => void; onSaved: (text: string) => void }) {
  const editorial = !event || event.source === 'editorial'
  // Which row each date in the form came from; a date added here has none.
  const [dates] = useState(() => sorted(event?.event_dates ?? []))
  const [openedAt] = useState(() => Date.now())
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const form = useForm<FormIn, unknown, FormOut>({
    resolver: zodResolver(editorial ? editorialForm : hostForm) as unknown as Resolver<FormIn, unknown, FormOut>,
    defaultValues: {
      data: event
        ? toFormData(event, dates.map((d) => ({ start: Date.parse(d.starts_at), end: Date.parse(d.ends_at) })))
        : { ...EMPTY_EVENT, source_url: '' },
    } as Partial<FormIn> as never,
  })

  async function onSubmit({ data }: FormOut) {
    setSaving(true)
    setError(null)
    try {
      if (event) {
        // Match by day first, so removing one date does not move the others.
        const free = new Map(dates.map((d) => [vnDay(Date.parse(d.starts_at)), d.id]))
        const matched = data.dates.map((day) => {
          const id = free.get(day)
          if (id) free.delete(day)
          return id ?? null
        })
        const left = [...free.values()]
        const ids = matched.map((id) => id ?? (data.dates.length >= dates.length ? left.shift() ?? null : null))
        await api(`/${event.id}`, 'PATCH', { action: 'update', data, date_ids: ids })
        onSaved(`“${data.title}” was saved.`)
      } else {
        await api('', 'POST', { data })
        onSaved(`“${data.title}” is live.`)
      }
    } catch (err) {
      if (err instanceof ApiError) applyServerIssues(form, err.issues)
      setError(err instanceof Error ? err.message : 'Failed')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit, () => setError('Some fields need attention. See the messages in red.'))} noValidate>
      <button type="button" onClick={onClose} className="mb-4 inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900"><ArrowLeft size={15} /> Back to events</button>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="bg-white border border-[#edf0f5] rounded-xl p-5">
          <EventFields form={form} now={openedAt} editorial={editorial} anyDate dateNote="One start and end time for all dates." />
        </div>
        <aside className="space-y-4 xl:sticky xl:top-6">
          <EventPreview form={form} />
          {error && <p className="text-sm text-red-600">{error}</p>}
          <button type="submit" disabled={saving} className="w-full h-11 rounded-xl bg-[#0F6E56] text-white text-sm font-semibold hover:bg-[#0B5C48] disabled:opacity-50 inline-flex items-center justify-center gap-2">
            {saving && <Loader2 size={15} className="animate-spin" />} {event ? 'Save' : 'Publish now'}
          </button>
        </aside>
      </div>
    </form>
  )
}
