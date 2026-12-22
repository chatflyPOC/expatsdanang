'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { clsx } from 'clsx'
import {
  CalendarDays, ChevronDown, ExternalLink, Loader2, MapPinned, BookOpen, RefreshCw, Ticket,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import {
  PACKAGES, STATUS_LABELS, describeOrder, orderTitle, SubmissionKind, SubmissionStatus,
  formatUsd, formatVnd, transferContent,
} from '@/lib/advertise'
import { AMENITIES, CATEGORIES, DISTRICTS } from '@/types/directory'
import { EVENT_CATEGORY, formatDayShort, formatEventPrice, isEventCategory } from '@/lib/events'

type Submission = {
  id: string
  created_at: string
  code: string
  kind: SubmissionKind
  status: SubmissionStatus
  price_usd: number
  amount_vnd: number
  duration_months: number
  payment_ref: string | null
  paid_at: string | null
  contact_name: string
  contact_email: string
  contact_phone: string | null
  payload: Record<string, unknown>
  public_path: string | null
  published_at: string | null
  expires_at: string | null
  decision_note: string | null
  admin_notes: string | null
}

type Filter = 'action' | SubmissionStatus | 'all'

const STATUS_STYLES: Record<SubmissionStatus, string> = {
  pending_payment: 'bg-amber-100 text-amber-700',
  paid: 'bg-blue-100 text-blue-700',
  published: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-600',
  cancelled: 'bg-gray-100 text-gray-500',
}

const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '—'

const titleOf = (s: Submission) => orderTitle(s.kind, s.payload) || '(untitled)'
const datesOf = (s: Submission) => (Array.isArray(s.payload.dates) ? (s.payload.dates as string[]) : [])

/** `emailed` is set by actions that email the business: whether Resend accepted it. */
async function act(id: string, body: Record<string, unknown>): Promise<{ submission: Submission; emailed?: boolean }> {
  const res = await fetch(`/api/admin/submissions/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok) throw new Error(json.error || `Failed (${res.status})`)
  return { submission: json.submission as Submission, emailed: json.emailed }
}

export function SubmissionsTab() {
  const supabase = useMemo(() => createClient(), [])
  const [rows, setRows] = useState<Submission[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [filter, setFilter] = useState<Filter>('action')
  const [open, setOpen] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('submissions')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(300)
    if (error) setLoadError(error.message)
    else {
      setLoadError(null)
      setRows((data as Submission[]) ?? [])
    }
    setLoading(false)
  }, [supabase])

  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch, same as the other admin tabs
  useEffect(() => { load() }, [load])

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: rows.length, action: 0 }
    for (const r of rows) {
      c[r.status] = (c[r.status] ?? 0) + 1
      if (r.status === 'pending_payment' || r.status === 'paid') c.action += 1
    }
    return c
  }, [rows])

  const visible = rows.filter((r) =>
    filter === 'all' ? true
    : filter === 'action' ? r.status === 'pending_payment' || r.status === 'paid'
    : r.status === filter
  )

  // Shown at the top of the tab: after publishing, the row leaves "Needs action" and its panel closes.
  const [banner, setBanner] = useState<{ ok: boolean; text: string } | null>(null)

  const replace = (s: Submission, emailed?: boolean) => {
    setRows((prev) => prev.map((r) => (r.id === s.id ? s : r)))
    if (emailed === true) setBanner({ ok: true, text: `${s.kind === 'event_pass' ? 'Year pass' : 'Approval'} email with the link sent to ${s.contact_email} for “${titleOf(s)}”.` })
    if (emailed === false) setBanner({ ok: false, text: `“${titleOf(s)}” is ${s.kind === 'event_pass' ? 'active' : 'published'}, but the email with the link to ${s.contact_email} could not be sent. Open it under Published and use “Send approval email again”, or send them the link yourself.` })
  }

  const FILTERS: { id: Filter; label: string }[] = [
    { id: 'action', label: 'Needs action' },
    { id: 'pending_payment', label: STATUS_LABELS.pending_payment },
    { id: 'paid', label: STATUS_LABELS.paid },
    { id: 'published', label: STATUS_LABELS.published },
    { id: 'rejected', label: STATUS_LABELS.rejected },
    { id: 'cancelled', label: STATUS_LABELS.cancelled },
    { id: 'all', label: 'All' },
  ]

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFilter(f.id)}
            className={clsx(
              'text-xs px-3 py-1.5 rounded-full border transition-colors',
              filter === f.id ? 'bg-[#1D9E75] text-white border-[#1D9E75]' : 'border-[#D1D5DB] text-gray-600 hover:bg-gray-50'
            )}
          >
            {f.label} <span className="opacity-70">({counts[f.id] ?? 0})</span>
          </button>
        ))}
        <button onClick={load} className="ml-auto text-xs text-gray-500 hover:text-[#1D9E75] flex items-center gap-1">
          <RefreshCw size={12} /> Reload
        </button>
      </div>

      <p className="text-xs text-gray-500">
        Check the Techcombank account for transfers whose message carries the order code, then mark the
        order paid. Publishing creates the listing, guide or event and emails the business its approval, the link and a thank-you.
        A year pass needs no review: marking it paid creates it and emails the host its private link.
      </p>

      {banner && (
        <div className={clsx('flex items-start gap-3 text-sm rounded-lg p-3', banner.ok ? 'bg-green-50 text-green-800' : 'bg-amber-50 text-amber-800')}>
          <p className="flex-1">{banner.text}</p>
          <button onClick={() => setBanner(null)} className="text-xs opacity-70 hover:opacity-100">Dismiss</button>
        </div>
      )}
      {loadError && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
          {loadError}. If the table is missing, apply supabase/migrations/011_paid_submissions.sql.
        </p>
      )}
      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-gray-400 bg-white border border-[#edf0f5] rounded-xl p-6 text-center">Nothing here.</p>
      ) : (
        <div className="bg-white rounded-xl border border-[#edf0f5] shadow-sm divide-y divide-[#edf0f5]">
          {visible.map((s) => (
            <div key={s.id}>
              <button
                onClick={() => setOpen(open === s.id ? null : s.id)}
                className="w-full flex items-center gap-3 px-4 py-3 text-left hover:bg-gray-50"
              >
                {s.kind === 'listing'
                  ? <MapPinned size={16} className="text-[#1D9E75] flex-none" />
                  : s.kind === 'event' ? <CalendarDays size={16} className="text-[#C9432C] flex-none" />
                  : s.kind === 'event_pass' ? <Ticket size={16} className="text-[#C9432C] flex-none" />
                  : <BookOpen size={16} className="text-[#8b5cf6] flex-none" />}
                <span className="font-mono text-xs text-gray-500 w-24 flex-none">{s.code}</span>
                <span className="flex-1 min-w-0">
                  <span className="block text-sm font-medium text-gray-900 truncate">{titleOf(s)}</span>
                  <span className="block text-xs text-gray-400 truncate">
                    {s.kind === 'event' && datesOf(s)[0] && <strong className="font-semibold text-[#C9432C]">{formatDayShort(datesOf(s)[0])} · </strong>}
                    {s.contact_name} · {s.contact_email}
                  </span>
                </span>
                <span className="text-xs text-gray-500 hidden sm:block w-28 text-right">{formatVnd(s.amount_vnd)}</span>
                <span className={clsx('text-[11px] font-semibold px-2 py-0.5 rounded-full flex-none', STATUS_STYLES[s.status])}>
                  {STATUS_LABELS[s.status]}
                </span>
                <ChevronDown size={15} className={clsx('text-gray-400 transition-transform flex-none', open === s.id && 'rotate-180')} />
              </button>
              {open === s.id && <Detail s={s} onChange={replace} />}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Detail({ s, onChange }: { s: Submission; onChange: (s: Submission, emailed?: boolean) => void }) {
  const [busy, setBusy] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [paymentRef, setPaymentRef] = useState('')
  const [rejectNote, setRejectNote] = useState('')
  const [showReject, setShowReject] = useState(false)
  const [notes, setNotes] = useState(s.admin_notes ?? '')

  async function run(name: string, body: Record<string, unknown>, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return
    setBusy(name)
    setError(null)
    try {
      const { submission, emailed } = await act(s.id, body)
      onChange(submission, emailed)
      setShowReject(false)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Failed')
    } finally {
      setBusy(null)
    }
  }

  const btn = 'text-xs font-medium px-3 py-1.5 rounded-full transition-colors disabled:opacity-50 inline-flex items-center gap-1'

  return (
    <div className="px-4 pb-5 pt-1 bg-[#fafbfc] space-y-4">
      <div className="grid md:grid-cols-2 gap-4 text-sm">
        <dl className="bg-white border border-[#edf0f5] rounded-lg p-3 space-y-1.5">
          <Item k="Package" v={`${PACKAGES[s.kind].name} · ${describeOrder(s.kind, s.duration_months, datesOf(s).length)}`} />
          <Item k="Amount" v={`${formatVnd(s.amount_vnd)} (${formatUsd(Number(s.price_usd))})`} />
          <Item k="Transfer message" v={<span className="font-mono">{transferContent(s.code, s.kind)}</span>} />
          <Item k="Ordered" v={fmt(s.created_at)} />
          {s.paid_at && <Item k="Paid" v={`${fmt(s.paid_at)}${s.payment_ref ? ` · ref ${s.payment_ref}` : ''}`} />}
          {s.published_at && <Item k="Published" v={`${fmt(s.published_at)} → ${s.expires_at ? `until ${fmt(s.expires_at)}` : 'no end date'}`} />}
          {s.decision_note && <Item k="Rejection note" v={s.decision_note} />}
        </dl>
        <dl className="bg-white border border-[#edf0f5] rounded-lg p-3 space-y-1.5">
          <Item k="Contact" v={s.contact_name} />
          <Item k="Email" v={<a className="text-[#1AA5D8] hover:underline" href={`mailto:${s.contact_email}`}>{s.contact_email}</a>} />
          <Item k="Phone" v={s.contact_phone ?? '—'} />
          <Item k="Order page" v={<a className="text-[#1AA5D8] hover:underline" href={`/advertise/order/${s.id}`} target="_blank" rel="noreferrer">open</a>} />
        </dl>
      </div>

      {s.kind === 'listing' ? <ListingPreview p={s.payload} />
        : s.kind === 'event' ? <EventPreview p={s.payload} />
        : s.kind === 'guide' ? <GuidePreview p={s.payload} />
        : null}

      <div className="bg-white border border-[#edf0f5] rounded-lg p-3 space-y-3">
        {s.status === 'published' && s.public_path && (
          <p className="text-sm">
            Live at{' '}
            <a href={s.public_path} target="_blank" rel="noreferrer" className="text-[#1AA5D8] hover:underline inline-flex items-center gap-1">
              {s.public_path} <ExternalLink size={12} />
            </a>
            . {s.kind === 'event_pass' ? 'This is the host’s private page: do not share it.' : `Edit it in the ${s.kind === 'listing' ? 'Directory' : s.kind === 'event' ? 'Events' : 'Guides'} tab.`}
          </p>
        )}
        {s.status === 'published' && s.public_path && (
          <button
            disabled={!!busy}
            onClick={() => run('resend', { action: 'resend_published_email' }, `Email the link to ${s.contact_email} again?`)}
            className={clsx(btn, 'border border-[#D1D5DB] text-gray-600 hover:bg-gray-50')}
          >
            {busy === 'resend' && <Loader2 size={12} className="animate-spin" />} Send approval email again
          </button>
        )}

        {(s.status === 'pending_payment' || s.status === 'cancelled') && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              value={paymentRef}
              onChange={(e) => setPaymentRef(e.target.value)}
              placeholder="Bank transaction ref (optional)"
              className="border border-[#E5E7EB] rounded-lg px-3 py-1.5 text-xs w-64 outline-none focus:border-[#1D9E75]"
            />
            <button
              disabled={!!busy}
              onClick={() => run('paid', { action: 'mark_paid', payment_ref: paymentRef }, `Confirm you received ${formatVnd(s.amount_vnd)} with message ${transferContent(s.code, s.kind)}? ${s.kind === 'event_pass' ? 'This starts the year pass and emails its link.' : 'The business gets an email.'}`)}
              className={clsx(btn, 'bg-blue-600 text-white hover:bg-blue-700')}
            >
              {busy === 'paid' && <Loader2 size={12} className="animate-spin" />} Mark paid
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-2">
          {s.status === 'paid' && (
            <button
              disabled={!!busy}
              onClick={() => run('publish', { action: 'publish' }, `Publish “${titleOf(s)}” on the site now? ${s.contact_email} gets an approval email with the link.`)}
              className={clsx(btn, 'bg-[#1D9E75] text-white hover:bg-[#0F6E56]')}
            >
              {busy === 'publish' && <Loader2 size={12} className="animate-spin" />} Publish
            </button>
          )}
          {(s.status === 'pending_payment' || s.status === 'paid') && (
            <button disabled={!!busy} onClick={() => setShowReject((v) => !v)} className={clsx(btn, 'border border-red-200 text-red-600 hover:bg-red-50')}>
              Reject…
            </button>
          )}
          {s.status === 'pending_payment' && (
            <button
              disabled={!!busy}
              onClick={() => run('cancel', { action: 'cancel' }, 'Cancel this unpaid order? No email is sent.')}
              className={clsx(btn, 'border border-[#D1D5DB] text-gray-600 hover:bg-gray-50')}
            >
              {busy === 'cancel' && <Loader2 size={12} className="animate-spin" />} Cancel order
            </button>
          )}
        </div>

        {showReject && (
          <div className="space-y-2">
            <textarea
              value={rejectNote}
              onChange={(e) => setRejectNote(e.target.value)}
              rows={3}
              placeholder="Reason, in English — the business sees this in the email and on the order page."
              className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75]"
            />
            <button
              disabled={!!busy || !rejectNote.trim()}
              onClick={() => run('reject', { action: 'reject', note: rejectNote }, s.status === 'paid' ? 'This order is paid: the email promises a full refund. Reject it?' : undefined)}
              className={clsx(btn, 'bg-red-600 text-white hover:bg-red-700')}
            >
              {busy === 'reject' && <Loader2 size={12} className="animate-spin" />} Send rejection
            </button>
          </div>
        )}

        <div className="flex items-start gap-2">
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={2}
            placeholder="Internal notes (not sent)"
            className="flex-1 border border-[#E5E7EB] rounded-lg px-3 py-2 text-xs outline-none focus:border-[#1D9E75]"
          />
          <button
            disabled={!!busy || notes === (s.admin_notes ?? '')}
            onClick={() => run('notes', { action: 'notes', admin_notes: notes })}
            className={clsx(btn, 'border border-[#D1D5DB] text-gray-600 hover:bg-gray-50')}
          >
            Save note
          </button>
        </div>
        {error && <p className="text-xs text-red-600">{error}</p>}
      </div>
    </div>
  )
}

function Item({ k, v }: { k: string; v: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <dt className="text-gray-400 w-32 flex-none">{k}</dt>
      <dd className="text-gray-800 min-w-0 break-words">{v}</dd>
    </div>
  )
}

const str = (v: unknown) => (typeof v === 'string' && v ? v : '—')
const list = (v: unknown) => (Array.isArray(v) && v.length ? v.join(', ') : '—')

function ListingPreview({ p }: { p: Record<string, unknown> }) {
  const images = Array.isArray(p.images) ? (p.images as string[]) : []
  const category = CATEGORIES.find((c) => c.slug === p.category)?.label ?? str(p.category)
  const district = DISTRICTS.find((d) => d.value === p.district)?.label ?? str(p.district)
  const amenities = Array.isArray(p.amenities)
    ? (p.amenities as string[]).map((k) => AMENITIES.find((a) => a.key === k)?.label ?? k)
    : []
  return (
    <div className="bg-white border border-[#edf0f5] rounded-lg p-3 text-sm space-y-3">
      <div className="flex gap-2 overflow-x-auto">
        {images.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview of uploaded photos
          <a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} alt={`Photo ${i + 1}`} className="h-24 w-32 object-cover rounded-md border border-[#edf0f5]" /></a>
        ))}
      </div>
      <dl className="grid md:grid-cols-2 gap-x-6 gap-y-1.5">
        <Item k="Name" v={str(p.name)} />
        <Item k="Category" v={category} />
        <Item k="Area" v={district} />
        <Item k="Address" v={str(p.address)} />
        <Item k="Maps" v={typeof p.maps_url === 'string' ? <a className="text-[#1AA5D8] hover:underline break-all" href={p.maps_url} target="_blank" rel="noreferrer">{p.maps_url}</a> : '—'} />
        <Item k="Hours" v={str(p.hours)} />
        <Item k="Phone / Zalo" v={`${str(p.phone)} / ${str(p.zalo)}`} />
        <Item k="Website" v={str(p.website)} />
        <Item k="Facebook" v={str(p.facebook)} />
        <Item k="Email" v={str(p.email)} />
        <Item k="English (self-reported)" v={str(p.english_level)} />
        <Item k="Price level" v={p.price_level ? '$'.repeat(Number(p.price_level)) : '—'} />
        <Item k="Payment" v={list(p.payment_methods)} />
        <Item k="Good for" v={list(p.good_for)} />
      </dl>
      <Item k="Features" v={amenities.length ? amenities.join(', ') : '—'} />
      <Item k="One-liner" v={str(p.short_description)} />
      <Item k="About" v={<span className="whitespace-pre-line">{str(p.description)}</span>} />
    </div>
  )
}

function EventPreview({ p }: { p: Record<string, unknown> }) {
  const dates = Array.isArray(p.dates) ? (p.dates as string[]) : []
  const link = (v: unknown) => typeof v === 'string' && v
    ? <a className="text-[#1AA5D8] hover:underline break-all" href={v} target="_blank" rel="noreferrer">{v}</a> : '—'
  return (
    <div className="bg-white border border-[#edf0f5] rounded-lg p-3 text-sm space-y-3">
      {typeof p.poster_url === 'string' && p.poster_url && (
        // eslint-disable-next-line @next/next/no-img-element -- admin preview of an uploaded poster
        <a href={p.poster_url} target="_blank" rel="noreferrer"><img src={p.poster_url} alt="Poster" className="h-40 rounded-md border border-[#edf0f5]" /></a>
      )}
      <dl className="grid md:grid-cols-2 gap-x-6 gap-y-1.5">
        <Item k="Event" v={str(p.title)} />
        <Item k="Type" v={isEventCategory(p.category) ? EVENT_CATEGORY[p.category].label : str(p.category)} />
        <Item k="Dates" v={dates.map(formatDayShort).join(', ') || '—'} />
        <Item k="Time" v={`${str(p.start_time)} – ${str(p.end_time)}`} />
        <Item k="Venue" v={`${str(p.venue)}, ${DISTRICTS.find((d) => d.value === p.district)?.label ?? str(p.district)}`} />
        <Item k="Maps" v={link(p.maps_url)} />
        <Item k="Price" v={`${formatEventPrice(Number(p.price_vnd ?? 0))}${p.price_note ? ` (${p.price_note})` : ''}`} />
        <Item k="Languages" v={list(p.languages)} />
        <Item k="Host" v={str(p.host_name)} />
        <Item k="Contact link" v={link(p.contact)} />
      </dl>
      <Item k="About" v={<span className="whitespace-pre-line">{str(p.description)}</span>} />
    </div>
  )
}

function GuidePreview({ p }: { p: Record<string, unknown> }) {
  const faqs = Array.isArray(p.faqs) ? (p.faqs as { q: string; a: string }[]) : []
  const takeaways = Array.isArray(p.key_takeaways) ? (p.key_takeaways as string[]) : []
  return (
    <div className="bg-white border border-[#edf0f5] rounded-lg p-3 text-sm space-y-3">
      <div className="flex gap-3">
        {typeof p.cover_image === 'string' && (
          // eslint-disable-next-line @next/next/no-img-element -- admin preview
          <img src={p.cover_image} alt="Cover" className="h-24 w-40 object-cover rounded-md border border-[#edf0f5] flex-none" />
        )}
        <div className="min-w-0">
          <p className="font-semibold text-gray-900">{str(p.title)}</p>
          <p className="text-xs text-gray-500">{str(p.category)} · {Number(p.word_count ?? 0).toLocaleString('en-US')} words</p>
          <p className="text-xs text-gray-600 mt-1">{str(p.excerpt)}</p>
        </div>
      </div>
      <dl className="grid md:grid-cols-2 gap-x-6 gap-y-1.5">
        <Item k="Author" v={`${str(p.author_name)} — ${str(p.author_title)}`} />
        <Item k="Business" v={<>{str(p.business_name)} · <span className="break-all">{str(p.business_url)}</span></>} />
      </dl>
      <Item k="Bio" v={str(p.author_bio)} />
      {takeaways.length > 0 && <Item k="Takeaways" v={<ul className="list-disc pl-4">{takeaways.map((t, i) => <li key={i}>{t}</li>)}</ul>} />}
      {/* Server-rendered from the TipTap document by lib/tiptap-render — no raw HTML from the submitter. */}
      <div className="border border-[#edf0f5] rounded-lg p-4 max-h-[480px] overflow-y-auto">
        <div className="ProseMirror text-sm" dangerouslySetInnerHTML={{ __html: typeof p.content_html === 'string' ? p.content_html : '' }} />
      </div>
      {faqs.length > 0 && (
        <div className="space-y-1">
          {faqs.map((f, i) => <p key={i}><strong>Q: {f.q}</strong><br />A: {f.a}</p>)}
        </div>
      )}
    </div>
  )
}
