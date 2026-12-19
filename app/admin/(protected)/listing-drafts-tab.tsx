'use client'
import { useCallback, useEffect, useMemo, useState } from 'react'
import { clsx } from 'clsx'
import {
  Archive, ArchiveRestore, Check, Copy, ExternalLink, Loader2, Pencil, Plus, RefreshCw, Wand2,
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { STATUS_LABELS, SubmissionStatus } from '@/lib/advertise'
import {
  ListingDraftData, draftPath, newDraftToken, parseDraftText, sanitizeDraftData,
} from '@/lib/listing-drafts'
import { CATEGORIES, DISTRICTS } from '@/types/directory'

/**
 * Listing drafts: start a directory listing for a business from what we
 * already know, and send them a link to finish it. The business checks the
 * details, adds photos, address and contact details, and pays as usual; its
 * order then shows up under Paid submissions like any other.
 */

type Draft = {
  id: string
  created_at: string
  token: string
  business_name: string
  data: ListingDraftData
  note: string | null
  status: 'active' | 'archived'
  opened_at: string | null
  submitted_at: string | null
  submission: { code: string; status: SubmissionStatus } | null
}

const SELECT = '*, submission:submissions(code, status)'

const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '—'

const inp = 'w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75] bg-white'
const btn = 'text-xs font-medium px-3 py-1.5 rounded-full transition-colors disabled:opacity-50 inline-flex items-center gap-1'

const linkFor = (token: string) =>
  `${typeof window === 'undefined' ? '' : window.location.origin}${draftPath(token)}`

export function ListingDraftsTab() {
  const supabase = useMemo(() => createClient(), [])
  const [rows, setRows] = useState<Draft[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [showArchived, setShowArchived] = useState(false)
  // null: list only; 'new': creating; otherwise the id being edited.
  const [editing, setEditing] = useState<string | null>(null)
  const [justCreated, setJustCreated] = useState<Draft | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('listing_drafts')
      .select(SELECT)
      .order('created_at', { ascending: false })
      .limit(300)
    if (error) setLoadError(error.message)
    else {
      setLoadError(null)
      setRows((data as Draft[]) ?? [])
    }
    setLoading(false)
  }, [supabase])

  // eslint-disable-next-line react-hooks/set-state-in-effect -- initial fetch, same as the other admin tabs
  useEffect(() => { load() }, [load])

  const visible = rows.filter((r) => showArchived || r.status === 'active')
  const archivedCount = rows.filter((r) => r.status === 'archived').length

  const upsert = (d: Draft) =>
    setRows((prev) => (prev.some((r) => r.id === d.id) ? prev.map((r) => (r.id === d.id ? d : r)) : [d, ...prev]))

  async function setStatus(d: Draft, status: Draft['status']) {
    const { data, error } = await supabase.from('listing_drafts').update({ status }).eq('id', d.id).select(SELECT).single()
    if (error) window.alert(error.message)
    else upsert(data as Draft)
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => { setEditing('new'); setJustCreated(null) }}
          className={clsx(btn, 'bg-[#1D9E75] text-white hover:bg-[#0F6E56]')}
        >
          <Plus size={13} /> New draft
        </button>
        {archivedCount > 0 && (
          <button
            onClick={() => setShowArchived((v) => !v)}
            className={clsx(btn, 'border border-[#D1D5DB] text-gray-600 hover:bg-gray-50')}
          >
            {showArchived ? 'Hide archived' : `Show archived (${archivedCount})`}
          </button>
        )}
        <button onClick={load} className="ml-auto text-xs text-gray-500 hover:text-[#1D9E75] flex items-center gap-1">
          <RefreshCw size={12} /> Reload
        </button>
      </div>

      <p className="text-xs text-gray-500">
        Paste what you know about a business, check the fields, and send the business its link. They see the
        listing form filled in, confirm the details, add photos, address and contact details, and pay the usual
        price. Their order then appears under Paid submissions. Photos are never part of a draft.
      </p>

      {justCreated && (
        <div className="flex flex-wrap items-center gap-3 text-sm rounded-lg p-3 bg-green-50 text-green-800">
          <p className="flex-1 min-w-0">
            Draft for “{justCreated.business_name}” saved. Send this link to the business:
            <span className="block font-mono text-xs mt-1 break-all">{linkFor(justCreated.token)}</span>
          </p>
          <CopyButton text={linkFor(justCreated.token)} />
          <button onClick={() => setJustCreated(null)} className="text-xs opacity-70 hover:opacity-100">Dismiss</button>
        </div>
      )}

      {editing === 'new' && (
        <DraftEditor
          onCancel={() => setEditing(null)}
          onSaved={(d) => { upsert(d); setEditing(null); setJustCreated(d) }}
        />
      )}

      {loadError && (
        <p className="text-sm text-red-600 bg-red-50 rounded-lg p-3">
          {loadError}. If the table is missing, apply supabase/migrations/013_listing_drafts.sql.
        </p>
      )}

      {loading ? (
        <p className="text-sm text-gray-400">Loading…</p>
      ) : visible.length === 0 ? (
        <p className="text-sm text-gray-400 bg-white border border-[#edf0f5] rounded-xl p-6 text-center">
          No drafts yet. Use “New draft” to start one.
        </p>
      ) : (
        <div className="bg-white rounded-xl border border-[#edf0f5] shadow-sm divide-y divide-[#edf0f5]">
          {visible.map((d) =>
            editing === d.id ? (
              <div key={d.id} className="p-3">
                <DraftEditor existing={d} onCancel={() => setEditing(null)} onSaved={(saved) => { upsert(saved); setEditing(null) }} />
              </div>
            ) : (
              <div key={d.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
                <span className="flex-1 min-w-[12rem]">
                  <span className={clsx('block text-sm font-medium truncate', d.status === 'archived' ? 'text-gray-400' : 'text-gray-900')}>
                    {d.business_name}
                  </span>
                  <span className="block text-xs text-gray-400 truncate">
                    Created {fmt(d.created_at)}{d.note ? ` · ${d.note}` : ''}
                  </span>
                </span>
                <DraftState d={d} />
                <div className="flex items-center gap-1.5">
                  {d.status === 'active' && !d.submitted_at && <CopyButton text={linkFor(d.token)} />}
                  <a
                    href={draftPath(d.token)}
                    target="_blank"
                    rel="noreferrer"
                    title="Open the link as the business sees it"
                    className={clsx(btn, 'border border-[#D1D5DB] text-gray-600 hover:bg-gray-50')}
                  >
                    <ExternalLink size={12} /> Open
                  </a>
                  {!d.submitted_at && (
                    <button onClick={() => setEditing(d.id)} className={clsx(btn, 'border border-[#D1D5DB] text-gray-600 hover:bg-gray-50')}>
                      <Pencil size={12} /> Edit
                    </button>
                  )}
                  {d.status === 'active' ? (
                    <button
                      onClick={() => window.confirm(`Archive the draft for “${d.business_name}”? Its link will open an empty form.`) && setStatus(d, 'archived')}
                      className={clsx(btn, 'border border-[#D1D5DB] text-gray-600 hover:bg-gray-50')}
                    >
                      <Archive size={12} /> Archive
                    </button>
                  ) : (
                    <button onClick={() => setStatus(d, 'active')} className={clsx(btn, 'border border-[#D1D5DB] text-gray-600 hover:bg-gray-50')}>
                      <ArchiveRestore size={12} /> Restore
                    </button>
                  )}
                </div>
              </div>
            )
          )}
        </div>
      )}
    </div>
  )
}

function DraftState({ d }: { d: Draft }) {
  if (d.submitted_at) {
    return (
      <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-green-100 text-green-700">
        Sent {fmt(d.submitted_at)}
        {d.submission && <> · <span className="font-mono">{d.submission.code}</span> · {STATUS_LABELS[d.submission.status]}</>}
      </span>
    )
  }
  if (d.status === 'archived') {
    return <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-gray-100 text-gray-500">Archived</span>
  }
  if (d.opened_at) {
    return <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-100 text-blue-700">Opened {fmt(d.opened_at)}</span>
  }
  return <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-700">Not opened yet</span>
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text)
          setCopied(true)
          setTimeout(() => setCopied(false), 1800)
        } catch {
          window.prompt('Copy the link:', text)
        }
      }}
      className={clsx(btn, copied ? 'bg-green-100 text-green-700' : 'bg-[#E1F5EE] text-[#0F6E56] hover:bg-[#cdeee0]')}
    >
      {copied ? <Check size={12} /> : <Copy size={12} />} {copied ? 'Copied' : 'Copy link'}
    </button>
  )
}

type Fields = Record<keyof ListingDraftData, string>

const EMPTY: Fields = {
  name: '', category: '', district: '', short_description: '', description: '', address: '', maps_url: '',
  hours: '', phone: '', zalo: '', website: '', facebook: '', email: '', english_level: '', price_level: '',
}

const toFields = (data: ListingDraftData): Fields => {
  const f = { ...EMPTY }
  for (const [k, v] of Object.entries(data)) if (v !== undefined) f[k as keyof Fields] = String(v)
  return f
}

function DraftEditor({ existing, onCancel, onSaved }: {
  existing?: Draft
  onCancel: () => void
  onSaved: (d: Draft) => void
}) {
  const supabase = useMemo(() => createClient(), [])
  const [pasted, setPasted] = useState('')
  const [notes, setNotes] = useState<string[]>([])
  const [f, setF] = useState<Fields>(() => (existing ? toFields(existing.data) : EMPTY))
  const [note, setNote] = useState(existing?.note ?? '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const set = (k: keyof Fields) => (e: { target: { value: string } }) => setF((prev) => ({ ...prev, [k]: e.target.value }))

  function fill() {
    const parsed = parseDraftText(pasted)
    setF({ ...EMPTY, ...toFields(parsed.data) })
    setNotes(parsed.notes)
  }

  async function save() {
    const data = sanitizeDraftData({ ...f, price_level: f.price_level ? Number(f.price_level) : undefined })
    if (!data.name) {
      setError('The business name is required.')
      return
    }
    // Fields that were filled but did not survive the clean-up, e.g. a link without https://.
    const dropped = (Object.keys(f) as (keyof Fields)[]).filter((k) => f[k].trim() && data[k] === undefined)
    if (dropped.length) {
      setError(`These fields have values the form will not accept: ${dropped.join(', ')}. Links must start with https://.`)
      return
    }
    setSaving(true)
    setError(null)
    const fields = { business_name: data.name, data, note: note.trim() || null }
    let result
    if (existing) {
      result = await supabase.from('listing_drafts').update(fields).eq('id', existing.id).select(SELECT).single()
    } else {
      // Retry on the rare token collision rather than checking first.
      for (let attempt = 0; attempt < 3; attempt++) {
        result = await supabase.from('listing_drafts').insert({ ...fields, token: newDraftToken() }).select(SELECT).single()
        if (result.error?.code !== '23505') break
      }
    }
    setSaving(false)
    if (!result || result.error) setError(result?.error?.message ?? 'Could not save the draft')
    else onSaved(result.data as Draft)
  }

  const label = 'block text-xs font-medium text-gray-600 mb-1'

  return (
    <div className="bg-white border border-[#edf0f5] rounded-xl shadow-sm p-4 space-y-4">
      <p className="text-sm font-semibold text-gray-900">{existing ? `Edit draft: ${existing.business_name}` : 'New listing draft'}</p>

      <div className="bg-[#fafbfc] border border-[#edf0f5] rounded-lg p-3 space-y-2">
        <label className={label} htmlFor="draft-paste">Paste a draft (optional)</label>
        <textarea
          id="draft-paste"
          rows={6}
          value={pasted}
          onChange={(e) => setPasted(e.target.value)}
          placeholder={'DRAFT LISTING\nBusiness name — one-line description\nCategory: Restaurants\nA paragraph about the business…\nWebsite: https://…'}
          className={clsx(inp, 'font-mono text-xs')}
        />
        <button
          onClick={fill}
          disabled={!pasted.trim()}
          className={clsx(btn, 'bg-[#0A3A5C] text-white hover:bg-[#0E1E2B]')}
        >
          <Wand2 size={12} /> Fill the fields{existing ? ' (replaces them)' : ''}
        </button>
        {notes.length > 0 && (
          <ul className="text-xs text-amber-800 bg-amber-50 rounded-lg p-2.5 space-y-1 list-disc pl-6">
            {notes.map((n) => <li key={n}>{n}</li>)}
          </ul>
        )}
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <div className="sm:col-span-2">
          <label className={label} htmlFor="d-name">Business name *</label>
          <input id="d-name" className={inp} maxLength={100} value={f.name} onChange={set('name')} />
        </div>
        <div>
          <label className={label} htmlFor="d-category">Category</label>
          <select id="d-category" className={inp} value={f.category} onChange={set('category')}>
            <option value="">— let the business choose —</option>
            {CATEGORIES.map((c) => <option key={c.slug} value={c.slug}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label className={label} htmlFor="d-district">Area</label>
          <select id="d-district" className={inp} value={f.district} onChange={set('district')}>
            <option value="">— let the business choose —</option>
            {DISTRICTS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="d-short">One-line description ({f.short_description.length}/160, at least 20)</label>
          <input id="d-short" className={inp} maxLength={160} value={f.short_description} onChange={set('short_description')} />
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="d-desc">About the business ({f.description.length}/1500)</label>
          <textarea id="d-desc" rows={5} className={inp} maxLength={1500} value={f.description} onChange={set('description')} />
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="d-address">Street address</label>
          <input id="d-address" className={inp} maxLength={200} value={f.address} onChange={set('address')} />
        </div>
        <div>
          <label className={label} htmlFor="d-maps">Google Maps link</label>
          <input id="d-maps" className={inp} value={f.maps_url} onChange={set('maps_url')} placeholder="https://maps.app.goo.gl/…" />
        </div>
        <div>
          <label className={label} htmlFor="d-hours">Opening hours</label>
          <input id="d-hours" className={inp} maxLength={120} value={f.hours} onChange={set('hours')} />
        </div>
        <div>
          <label className={label} htmlFor="d-website">Website</label>
          <input id="d-website" className={inp} value={f.website} onChange={set('website')} placeholder="https://…" />
        </div>
        <div>
          <label className={label} htmlFor="d-facebook">Facebook page</label>
          <input id="d-facebook" className={inp} value={f.facebook} onChange={set('facebook')} placeholder="https://facebook.com/…" />
        </div>
        <div>
          <label className={label} htmlFor="d-phone">Phone</label>
          <input id="d-phone" className={inp} maxLength={30} value={f.phone} onChange={set('phone')} />
        </div>
        <div>
          <label className={label} htmlFor="d-zalo">Zalo</label>
          <input id="d-zalo" className={inp} maxLength={30} value={f.zalo} onChange={set('zalo')} />
        </div>
        <div>
          <label className={label} htmlFor="d-email">Public email</label>
          <input id="d-email" className={inp} maxLength={120} value={f.email} onChange={set('email')} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className={label} htmlFor="d-english">English</label>
            <select id="d-english" className={inp} value={f.english_level} onChange={set('english_level')}>
              <option value="">—</option>
              <option value="fluent">Fluent</option>
              <option value="basic">Basic</option>
              <option value="none">Vietnamese only</option>
            </select>
          </div>
          <div>
            <label className={label} htmlFor="d-price">Price</label>
            <select id="d-price" className={inp} value={f.price_level} onChange={set('price_level')}>
              <option value="">—</option>
              <option value="1">$</option>
              <option value="2">$$</option>
              <option value="3">$$$</option>
            </select>
          </div>
        </div>
        <div className="sm:col-span-2">
          <label className={label} htmlFor="d-note">Private note (not shown to the business)</label>
          <input id="d-note" className={inp} value={note} onChange={(e) => setNote(e.target.value)} placeholder="e.g. Spoke to Linh on Zalo, 19 Dec" />
        </div>
      </div>

      {error && <p className="text-sm text-red-600 bg-red-50 rounded-lg p-2.5">{error}</p>}

      <div className="flex items-center gap-2">
        <button onClick={save} disabled={saving} className={clsx(btn, 'bg-[#1D9E75] text-white hover:bg-[#0F6E56]')}>
          {saving && <Loader2 size={12} className="animate-spin" />} {existing ? 'Save changes' : 'Save and get the link'}
        </button>
        <button onClick={onCancel} className={clsx(btn, 'border border-[#D1D5DB] text-gray-600 hover:bg-gray-50')}>Cancel</button>
      </div>
    </div>
  )
}
