'use client'
import { useState, useEffect, useCallback, useMemo, useRef } from 'react'
import { createClient } from '@/lib/supabase/client'
import { clsx } from 'clsx'
import {
  Plus, Pencil, Trash2, Loader2, ToggleLeft, ToggleRight, Upload, X, Wand2, ExternalLink, Clapperboard, SearchCheck,
} from 'lucide-react'
import { GUIDES, CATEGORY_COLORS } from '@/lib/guides'
import {
  Video, VideoCategory, VideoStatus, VIDEO_CATEGORIES, PublicVideo,
  formatDuration, normalizeHashtags, parseDuration, parseSummaryBlock, parseTikTokUrl, slugify,
} from '@/lib/videos'
import { revalidatePublic } from '@/lib/revalidate'
import { VideoCard } from '@/components/videos/VideoCard'

type Row = Video & { admin_notes: string | null }

interface BusinessOption {
  id: string
  name: string
  slug: string
  category: string
}

/** Form state keeps list fields as text while typing; they are parsed on save. */
interface Form {
  id?: string
  tiktok_url: string
  tiktok_id: string
  creator_handle: string
  creator_name: string
  duration: string
  posted_at: string
  title: string
  slug: string
  hashtags: string
  bullets: string
  our_note: string
  category: VideoCategory
  guide_slugs: string[]
  business_id: string
  thumbnail_url: string
  status: VideoStatus
  featured: boolean
  sort_order: number
  admin_notes: string
}

const EMPTY: Form = {
  tiktok_url: '', tiktok_id: '', creator_handle: '', creator_name: '', duration: '', posted_at: '',
  title: '', slug: '', hashtags: '', bullets: '', our_note: '',
  category: 'Lifestyle', guide_slugs: [], business_id: '', thumbnail_url: '',
  status: 'draft', featured: false, sort_order: 0, admin_notes: '',
}

const STATUS_META: Record<VideoStatus, { label: string; color: string }> = {
  published: { label: 'Published', color: 'bg-green-100 text-green-700 border-green-200' },
  draft: { label: 'Draft', color: 'bg-amber-100 text-amber-700 border-amber-200' },
  hidden: { label: 'Hidden', color: 'bg-gray-100 text-gray-500 border-gray-200' },
}

const INPUT =
  'w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75] focus:ring-1 focus:ring-[#1D9E75]/20 bg-white'

function toForm(row: Row): Form {
  return {
    id: row.id,
    tiktok_url: row.tiktok_url,
    tiktok_id: row.tiktok_id,
    creator_handle: row.creator_handle,
    creator_name: row.creator_name ?? '',
    duration: formatDuration(row.duration_seconds) ?? '',
    posted_at: row.posted_at ?? '',
    title: row.title,
    slug: row.slug,
    hashtags: row.hashtags.join(' '),
    bullets: row.bullets.join('\n'),
    our_note: row.our_note ?? '',
    category: row.category,
    guide_slugs: row.guide_slugs ?? [],
    business_id: row.business_id ?? '',
    thumbnail_url: row.thumbnail_url ?? '',
    status: row.status,
    featured: row.featured,
    sort_order: row.sort_order ?? 0,
    admin_notes: row.admin_notes ?? '',
  }
}

function bulletsFrom(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((line) => line.replace(/^\s*(?:[-•*–]|\d+[.)])\s+/, '').trim())
    .filter(Boolean)
}

function Section({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <div className="border border-[#E5E7EB] rounded-xl overflow-hidden">
      <div className="px-4 py-3 bg-gray-50 border-b border-[#E5E7EB]">
        <p className="text-sm font-semibold text-gray-700">{title}</p>
        {hint && <p className="text-xs text-gray-400 mt-0.5">{hint}</p>}
      </div>
      <div className="p-4 space-y-4">{children}</div>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="text-xs font-medium text-gray-600 mb-1 block">{label}</label>
      {children}
    </div>
  )
}

type PlayerProbe = { state: 'ok' | 'gone' | 'error'; detail?: string }

/**
 * Mounts one off-screen TikTok player and waits for its verdict. The player
 * posts `onPlayerError` with errorType INVALID_VIDEO within a few seconds for a
 * removed video; a video that loads posts no error, so silence until the
 * timeout counts as playing.
 */
function probeTikTokPlayer(tiktokId: string, timeoutMs = 10_000): Promise<PlayerProbe> {
  return new Promise((resolve) => {
    const iframe = document.createElement('iframe')
    iframe.src = `https://www.tiktok.com/player/v1/${tiktokId}?autoplay=0&muted=1`
    iframe.setAttribute('aria-hidden', 'true')
    iframe.tabIndex = -1
    iframe.style.cssText = 'position:fixed;left:-10000px;top:0;width:325px;height:578px;border:0;pointer-events:none'

    let settled = false
    const finish = (result: PlayerProbe) => {
      if (settled) return
      settled = true
      window.removeEventListener('message', onMessage)
      clearTimeout(timer)
      iframe.remove()
      resolve(result)
    }
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== 'https://www.tiktok.com' || event.source !== iframe.contentWindow) return
      let data: { type?: string; value?: { errorType?: string; errorCode?: number }; 'x-tiktok-player'?: boolean }
      try {
        data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
      } catch {
        return
      }
      if (!data?.['x-tiktok-player'] || data.type !== 'onPlayerError') return
      const type = data.value?.errorType
      finish(type === 'INVALID_VIDEO' ? { state: 'gone' } : { state: 'error', detail: type ?? `code ${data.value?.errorCode}` })
    }
    window.addEventListener('message', onMessage)
    const timer = setTimeout(() => finish({ state: 'ok' }), timeoutMs)
    document.body.appendChild(iframe)
  })
}

export function VideosTab() {
  const supabase = useMemo(() => createClient(), [])
  const [rows, setRows] = useState<Row[]>([])
  const [loadError, setLoadError] = useState('')
  const [businesses, setBusinesses] = useState<BusinessOption[]>([])
  const [statusFilter, setStatusFilter] = useState<VideoStatus | 'all'>('all')
  const [form, setForm] = useState<Form | null>(null)
  const [paste, setPaste] = useState('')
  const [showAllGuides, setShowAllGuides] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [uploading, setUploading] = useState(false)
  const [checking, setChecking] = useState(false)
  const [checkMessage, setCheckMessage] = useState('')
  const fileRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async () => {
    const { data, error } = await supabase
      .from('videos')
      .select('*')
      .order('featured', { ascending: false })
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false })
    setLoadError(error ? error.message : '')
    setRows((data as Row[] | null) ?? [])
  }, [supabase])

  useEffect(() => {
    load()
    supabase
      .from('businesses')
      .select('id, name, slug, category')
      .eq('status', 'published')
      .order('name')
      .then(({ data }) => setBusinesses((data as BusinessOption[] | null) ?? []))
  }, [load, supabase])

  const set = <K extends keyof Form>(key: K, value: Form[K]) =>
    setForm((prev) => (prev ? { ...prev, [key]: value } : prev))

  const openNew = () => {
    setForm({ ...EMPTY })
    setPaste('')
    setSaveError('')
    setShowAllGuides(false)
  }

  const openEdit = (row: Row) => {
    setForm(toForm(row))
    setPaste('')
    setSaveError('')
    setShowAllGuides(false)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  /** Fills ID and handle from the pasted link as soon as it is readable. */
  const onUrlChange = (value: string) => {
    setForm((prev) => {
      if (!prev) return prev
      const parsed = parseTikTokUrl(value)
      if (!parsed) return { ...prev, tiktok_url: value }
      return {
        ...prev,
        tiktok_url: parsed.handle ? parsed.url : value.trim(),
        tiktok_id: parsed.id,
        creator_handle: parsed.handle ?? prev.creator_handle,
      }
    })
  }

  const applyPaste = () => {
    const parsed = parseSummaryBlock(paste)
    setForm((prev) => {
      if (!prev) return prev
      return {
        ...prev,
        title: parsed.title || prev.title,
        hashtags: parsed.hashtags.length ? parsed.hashtags.join(' ') : prev.hashtags,
        bullets: parsed.bullets.length ? parsed.bullets.join('\n') : prev.bullets,
      }
    })
  }

  const uploadPoster = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      fd.append('folder', 'videos/posters')
      const res = await fetch('/api/upload', { method: 'POST', body: fd })
      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err.error ?? 'Upload failed')
      }
      const { url } = await res.json()
      set('thumbnail_url', url as string)
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (fileRef.current) fileRef.current.value = ''
    }
  }

  const togglePublished = async (row: Row) => {
    const next: VideoStatus = row.status === 'published' ? 'hidden' : 'published'
    const { error } = await supabase.from('videos').update({ status: next }).eq('id', row.id)
    if (error) alert(error.message)
    await revalidatePublic('videos')
    load()
  }

  const remove = async (row: Row) => {
    if (!confirm(`Delete "${row.title}"? This cannot be undone. To take it off the site but keep it, use the Live switch instead.`)) return
    const { error } = await supabase.from('videos').delete().eq('id', row.id)
    if (error) alert(error.message)
    await revalidatePublic('videos')
    if (form?.id === row.id) setForm(null)
    load()
  }

  const save = async () => {
    if (!form) return
    setSaving(true)
    setSaveError('')
    try {
      const parsed = parseTikTokUrl(form.tiktok_url)
      const tiktokId = form.tiktok_id.trim() || parsed?.id || ''
      if (!/^\d{6,25}$/.test(tiktokId)) {
        throw new Error('Paste the full TikTok video link (tiktok.com/@name/video/123…). Short vt.tiktok.com links need opening first.')
      }
      const handle = form.creator_handle.trim().replace(/^@/, '')
      if (!handle) throw new Error('Creator handle is required, for the credit line.')
      if (!form.title.trim()) throw new Error('Title is required.')
      const bullets = bulletsFrom(form.bullets)
      if (bullets.length === 0) throw new Error('Add at least one bullet point. The summary is what search engines read.')

      const slug = slugify(form.slug.trim() || `${form.title}-${handle}`)
      if (!slug) throw new Error('Could not build a slug from the title. Set one by hand.')

      const payload = {
        slug,
        tiktok_url: parsed?.handle ? parsed.url : form.tiktok_url.trim(),
        tiktok_id: tiktokId,
        creator_handle: handle,
        creator_name: form.creator_name.trim() || null,
        duration_seconds: parseDuration(form.duration),
        posted_at: form.posted_at || null,
        title: form.title.trim(),
        hashtags: normalizeHashtags(form.hashtags),
        bullets,
        our_note: form.our_note.trim() || null,
        category: form.category,
        guide_slugs: form.guide_slugs,
        business_id: form.business_id || null,
        thumbnail_url: form.thumbnail_url.trim() || null,
        status: form.status,
        featured: form.featured,
        sort_order: Number(form.sort_order) || 0,
        admin_notes: form.admin_notes.trim() || null,
      }

      const { error } = form.id
        ? await supabase.from('videos').update(payload).eq('id', form.id)
        : await supabase.from('videos').insert(payload)

      if (error) {
        if (error.code === '23505' && error.message.includes('tiktok_id')) {
          throw new Error('This TikTok video is already in the list.')
        }
        if (error.code === '23505' && error.message.includes('slug')) {
          throw new Error('Another video already uses this slug. Change the slug field.')
        }
        throw new Error(error.message)
      }

      await revalidatePublic('videos')
      setForm(null)
      load()
    } catch (e) {
      setSaveError(e instanceof Error ? e.message : 'Save failed')
    } finally {
      setSaving(false)
    }
  }

  const guideOptions = useMemo(() => {
    if (!form) return []
    return GUIDES.filter(
      (g) => showAllGuides || g.category === form.category || form.guide_slugs.includes(g.slug)
    )
  }, [form, showAllGuides])

  const preview: PublicVideo | null = useMemo(() => {
    if (!form || !form.tiktok_id || !form.title.trim()) return null
    const place = businesses.find((b) => b.id === form.business_id)
    return {
      id: form.id ?? 'preview',
      created_at: '',
      updated_at: '',
      slug: 'preview',
      tiktok_url: form.tiktok_url,
      tiktok_id: form.tiktok_id,
      creator_handle: form.creator_handle.replace(/^@/, '') || 'creator',
      creator_name: form.creator_name || null,
      duration_seconds: parseDuration(form.duration),
      posted_at: form.posted_at || null,
      title: form.title,
      hashtags: normalizeHashtags(form.hashtags),
      bullets: bulletsFrom(form.bullets),
      our_note: form.our_note || null,
      category: form.category,
      guide_slugs: form.guide_slugs,
      business_id: form.business_id || null,
      thumbnail_url: form.thumbnail_url || null,
      status: form.status,
      featured: form.featured,
      sort_order: form.sort_order,
      place: place ? { name: place.name, href: `/directory/${place.category}/${place.slug}` } : null,
    }
  }, [form, businesses])

  /**
   * Loads every published video in TikTok's own embed player, off-screen, and
   * hides the ones the player reports as INVALID_VIDEO (deleted or never
   * existed). It runs here in the admin's browser because that is the only
   * reliable signal: TikTok's oEmbed answers 200 even for a made-up id, and its
   * pages serve a bot check to servers. Only that definite error hides a story;
   * anything else is listed for a manual look.
   */
  async function checkRemoved() {
    const published = rows.filter((r) => r.status === 'published')
    if (published.length === 0) return
    setChecking(true)
    setCheckMessage(`Checking 0 of ${published.length}…`)
    const results: { row: Row; result: PlayerProbe }[] = []
    const queue = [...published]
    const worker = async () => {
      for (let row = queue.shift(); row; row = queue.shift()) {
        results.push({ row, result: await probeTikTokPlayer(row.tiktok_id) })
        setCheckMessage(`Checking ${results.length} of ${published.length}…`)
      }
    }
    await Promise.all(Array.from({ length: 5 }, worker))

    const gone = results.filter((r) => r.result.state === 'gone')
    const otherErrors = results.filter((r) => r.result.state === 'error')
    const today = new Date().toISOString().slice(0, 10)
    const supabase = createClient()
    let hideFailed = 0
    for (const { row } of gone) {
      const note = `Auto-hidden ${today}: TikTok's player reports the video as removed (INVALID_VIDEO).`
      const { error } = await supabase
        .from('videos')
        .update({ status: 'hidden', admin_notes: row.admin_notes ? `${note}\n${row.admin_notes}` : note })
        .eq('id', row.id)
      if (error) hideFailed++
    }
    if (gone.length > 0) {
      await revalidatePublic('videos')
      await load()
    }

    const parts = [`Checked ${results.length}: ${results.length - gone.length - otherErrors.length} play normally`]
    if (gone.length) parts.push(`hid ${gone.length - hideFailed} removed: ${gone.map((g) => g.row.title).join('; ')}`)
    if (hideFailed) parts.push(`${hideFailed} could not be hidden, try again`)
    if (otherErrors.length) {
      parts.push(`player error on ${otherErrors.map((e) => `${e.row.title} (${e.result.detail})`).join('; ')}, left published`)
    }
    setCheckMessage(parts.join(' · '))
    setChecking(false)
  }

  const filtered = rows.filter((r) => statusFilter === 'all' || r.status === statusFilter)

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 justify-between">
        <div className="flex flex-wrap gap-2">
          {(['all', 'published', 'draft', 'hidden'] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={clsx(
                'text-xs px-3 py-1.5 rounded-full border transition-colors',
                statusFilter === s
                  ? 'bg-[#1D9E75] text-white border-[#1D9E75]'
                  : 'border-[#E5E7EB] text-gray-600 hover:bg-gray-50'
              )}
            >
              {s === 'all'
                ? `All (${rows.length})`
                : `${STATUS_META[s].label} (${rows.filter((r) => r.status === s).length})`}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <a href="/stories" target="_blank" className="text-xs text-gray-500 hover:text-[#0F6E56] flex items-center gap-1">
            View /stories <ExternalLink size={12} />
          </a>
          <button
            onClick={checkRemoved}
            disabled={checking}
            title="Opens each published video in TikTok&apos;s player and hides the ones TikTok reports as removed. Takes about a minute."
            className="flex items-center gap-1.5 text-xs font-medium border border-[#E5E7EB] text-gray-600 px-3 py-2 rounded-full hover:bg-gray-50 disabled:opacity-60"
          >
            {checking ? <Loader2 size={13} className="animate-spin" /> : <SearchCheck size={13} />}
            {checking ? 'Checking…' : 'Check for removed videos'}
          </button>
          <button
            onClick={openNew}
            className="flex items-center gap-2 text-sm font-medium bg-[#1D9E75] text-white px-4 py-2 rounded-full hover:bg-[#0F6E56] transition-colors"
          >
            <Plus size={15} /> Add video
          </button>
        </div>
      </div>

      {checkMessage && (
        <p className="text-xs text-gray-600 bg-gray-50 border border-[#E5E7EB] rounded-lg px-3 py-2">{checkMessage}</p>
      )}

      {/* Editor */}
      {form && (
        <div className="bg-white border border-[#E5E7EB] rounded-xl shadow-sm">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
            <h3 className="font-semibold text-gray-900">{form.id ? 'Edit video' : 'Add a TikTok video'}</h3>
            <button onClick={() => setForm(null)} className="text-gray-400 hover:text-gray-600" aria-label="Close">
              <X size={18} />
            </button>
          </div>

          <div className="p-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
            <div className="space-y-5 min-w-0">
              <Section title="1. TikTok link" hint="Paste the full link from the browser address bar. ID and creator fill in by themselves.">
                <Field label="TikTok URL">
                  <input
                    className={INPUT}
                    value={form.tiktok_url}
                    onChange={(e) => onUrlChange(e.target.value)}
                    placeholder="https://www.tiktok.com/@diva_and_duty/video/7697193202511596830"
                  />
                </Field>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Field label="Video ID">
                    <input className={clsx(INPUT, 'font-mono')} value={form.tiktok_id} onChange={(e) => set('tiktok_id', e.target.value.trim())} />
                  </Field>
                  <Field label="Creator handle (without @)">
                    <input className={INPUT} value={form.creator_handle} onChange={(e) => set('creator_handle', e.target.value)} />
                  </Field>
                  <Field label="Creator display name (optional)">
                    <input className={INPUT} value={form.creator_name} onChange={(e) => set('creator_name', e.target.value)} placeholder="Bitsy & Liberty See The World" />
                  </Field>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Length (m:ss)">
                      <input className={INPUT} value={form.duration} onChange={(e) => set('duration', e.target.value)} placeholder="0:47" />
                    </Field>
                    <Field label="Posted on">
                      <input type="date" className={INPUT} value={form.posted_at} onChange={(e) => set('posted_at', e.target.value)} />
                    </Field>
                  </div>
                </div>
              </Section>

              <Section title="2. Summary" hint="Paste the block Claude writes (hashtags line, title, bullet points) and press Fill.">
                <div className="flex flex-col sm:flex-row gap-2">
                  <textarea
                    rows={4}
                    className={clsx(INPUT, 'font-mono text-xs')}
                    value={paste}
                    onChange={(e) => setPaste(e.target.value)}
                    placeholder={'Hashtags: #DaNang #ExpatsDaNang #Vinmec\n5 Hospital Tips for Foreigners in Da Nang\n- If you get sick, head to Vinmec International Hospital.\n- Bring your passport…'}
                  />
                  <button
                    type="button"
                    onClick={applyPaste}
                    disabled={!paste.trim()}
                    className="sm:self-start flex items-center justify-center gap-1.5 text-sm border border-[#1D9E75] text-[#0F6E56] px-4 py-2 rounded-lg hover:bg-[#E1F5EE] disabled:opacity-40"
                  >
                    <Wand2 size={14} /> Fill
                  </button>
                </div>
                <Field label="Title">
                  <input className={INPUT} value={form.title} onChange={(e) => set('title', e.target.value)} />
                </Field>
                <Field label="Hashtags (3–4, separated by spaces)">
                  <input className={INPUT} value={form.hashtags} onChange={(e) => set('hashtags', e.target.value)} placeholder="#DaNang #ExpatsDaNang #Vinmec" />
                </Field>
                <Field label="Bullet points (one per line)">
                  <textarea rows={6} className={INPUT} value={form.bullets} onChange={(e) => set('bullets', e.target.value)} />
                </Field>
                <Field label="Our take (optional, shown publicly): context only we can add, such as an address, a price we checked, a link to our listing">
                  <textarea rows={3} className={INPUT} value={form.our_note} onChange={(e) => set('our_note', e.target.value)} />
                </Field>
                <Field label="Slug (anchor on /stories, auto from the title if blank)">
                  <input className={clsx(INPUT, 'font-mono')} value={form.slug} onChange={(e) => set('slug', e.target.value)} placeholder={slugify(`${form.title}-${form.creator_handle}`) || 'auto'} />
                </Field>
              </Section>

              <Section title="3. Where it appears" hint="Every published video is on /stories (Expat Stories). Tagged guides also show it in their “What expats say” section (up to 3 per guide).">
                <Field label="Topic">
                  <div className="flex flex-wrap gap-2">
                    {VIDEO_CATEGORIES.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => set('category', c)}
                        className={clsx(
                          'text-xs px-3 py-1.5 rounded-full border transition-colors',
                          form.category === c ? 'bg-[#1D9E75] text-white border-[#1D9E75]' : 'border-[#E5E7EB] text-gray-600 hover:border-[#1D9E75]'
                        )}
                      >
                        {c}
                      </button>
                    ))}
                  </div>
                </Field>
                <Field label="Show inside these guides">
                  <div className="flex flex-wrap gap-2">
                    {guideOptions.map((g) => {
                      const active = form.guide_slugs.includes(g.slug)
                      return (
                        <button
                          key={g.slug}
                          type="button"
                          title={g.slug}
                          onClick={() =>
                            set('guide_slugs', active ? form.guide_slugs.filter((s) => s !== g.slug) : [...form.guide_slugs, g.slug])
                          }
                          className={clsx(
                            'text-xs px-3 py-1.5 rounded-full border text-left transition-colors',
                            active ? 'bg-[#1D9E75] text-white border-[#1D9E75]' : 'border-[#E5E7EB] text-gray-600 bg-white hover:border-[#1D9E75]'
                          )}
                        >
                          {g.title}
                        </button>
                      )
                    })}
                  </div>
                  <button type="button" onClick={() => setShowAllGuides((v) => !v)} className="mt-2 text-xs text-[#0F6E56] hover:underline">
                    {showAllGuides ? `Only ${form.category} guides` : 'Show guides from every topic'}
                  </button>
                </Field>
                <Field label="Directory listing it mentions (optional)">
                  <select className={INPUT} value={form.business_id} onChange={(e) => set('business_id', e.target.value)}>
                    <option value="">None</option>
                    {businesses.map((b) => (
                      <option key={b.id} value={b.id}>{b.name}</option>
                    ))}
                  </select>
                </Field>
              </Section>

              <Section title="4. Poster image (optional)" hint="Shown before the video plays. Upload a screenshot: TikTok’s own cover links expire after a few hours. Without one, a branded card with the title is shown.">
                <div className="flex items-center gap-4">
                  {form.thumbnail_url ? (
                    <div className="relative w-20 aspect-[9/16] rounded-lg overflow-hidden border border-[#E5E7EB]">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={form.thumbnail_url} alt="" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => set('thumbnail_url', '')}
                        className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5"
                        aria-label="Remove poster"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="w-20 aspect-[9/16] rounded-lg border border-dashed border-[#D1D5DB] flex items-center justify-center text-gray-300">
                      <Clapperboard size={18} />
                    </div>
                  )}
                  <div>
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={uploadPoster} />
                    <button
                      type="button"
                      onClick={() => fileRef.current?.click()}
                      disabled={uploading}
                      className="flex items-center gap-2 text-sm border border-[#D1D5DB] text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50 disabled:opacity-50"
                    >
                      {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
                      {uploading ? 'Uploading…' : 'Upload image'}
                    </button>
                  </div>
                </div>
              </Section>

              <Section title="5. Publishing">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <Field label="Status">
                    <select className={INPUT} value={form.status} onChange={(e) => set('status', e.target.value as VideoStatus)}>
                      <option value="draft">Draft</option>
                      <option value="published">Published</option>
                      <option value="hidden">Hidden</option>
                    </select>
                  </Field>
                  <Field label="Sort order (lower first)">
                    <input type="number" className={INPUT} value={form.sort_order} onChange={(e) => set('sort_order', Number(e.target.value))} />
                  </Field>
                  <Field label="Featured">
                    <button
                      type="button"
                      onClick={() => set('featured', !form.featured)}
                      className={clsx(
                        'w-full flex items-center gap-2 text-sm px-3 py-2 rounded-lg border transition-colors',
                        form.featured ? 'bg-[#E1F5EE] border-[#1D9E75] text-[#085041]' : 'border-[#E5E7EB] text-gray-500 hover:bg-gray-50'
                      )}
                    >
                      {form.featured ? <ToggleRight size={16} className="text-[#1D9E75]" /> : <ToggleLeft size={16} />}
                      Pin to the top
                    </button>
                  </Field>
                </div>
                <Field label="Internal notes (never shown)">
                  <textarea rows={2} className={INPUT} value={form.admin_notes} onChange={(e) => set('admin_notes', e.target.value)} placeholder="e.g. creator messaged on 17 Dec, happy to be featured" />
                </Field>
              </Section>

              {saveError && (
                <div className="bg-red-50 border border-red-200 rounded-lg px-4 py-3 text-sm text-red-600">{saveError}</div>
              )}

              <div className="flex gap-3 pt-2 border-t border-[#E5E7EB]">
                <button
                  onClick={save}
                  disabled={saving}
                  className="flex items-center gap-2 bg-[#1D9E75] text-white text-sm px-6 py-2.5 rounded-full hover:bg-[#0F6E56] disabled:opacity-50 transition-colors"
                >
                  {saving && <Loader2 size={14} className="animate-spin" />}
                  {saving ? 'Saving…' : form.id ? 'Update video' : 'Save video'}
                </button>
                <button
                  onClick={() => setForm(null)}
                  className="border border-[#D1D5DB] text-gray-600 text-sm px-5 py-2.5 rounded-full hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>

            {/* Live preview, the same card the public pages render */}
            <div className="xl:sticky xl:top-20 xl:self-start">
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">Preview</p>
              {preview ? (
                <VideoCard video={preview} headingLevel={3} showCategory stacked />
              ) : (
                <div className="border border-dashed border-[#D1D5DB] rounded-xl p-8 text-center text-sm text-gray-400">
                  Paste a TikTok link and a title to see the card.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* List */}
      <div className="bg-white border border-[#E5E7EB] rounded-xl overflow-hidden shadow-sm">
        {loadError ? (
          <div className="py-16 text-center text-gray-500">
            <p className="text-sm">Could not load videos: {loadError}</p>
            <p className="text-xs mt-1 text-gray-400">If the table is missing, apply migration 012_videos.sql.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-gray-400">
            <p className="text-sm">No videos yet</p>
            <p className="text-xs mt-1">Press “Add video” and paste a TikTok link.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-[#E5E7EB]">
                <tr className="text-left text-gray-500 text-xs">
                  <th className="px-4 py-3 font-medium">Video</th>
                  <th className="px-4 py-3 font-medium">Topic</th>
                  <th className="px-4 py-3 font-medium">In guides</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Publish</th>
                  <th className="px-4 py-3 font-medium"></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const meta = STATUS_META[row.status]
                  const published = row.status === 'published'
                  return (
                    <tr key={row.id} className="border-b border-[#F3F5F9] last:border-0 hover:bg-gray-50/50">
                      <td className="px-4 py-3">
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900 truncate max-w-[320px]">{row.title}</p>
                          <a
                            href={row.tiktok_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs text-gray-400 hover:text-[#0F6E56] inline-flex items-center gap-1"
                          >
                            @{row.creator_handle} <ExternalLink size={10} />
                          </a>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className={clsx('text-[11px] px-2 py-0.5 rounded-full font-medium', CATEGORY_COLORS[row.category])}>
                          {row.category}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {row.guide_slugs.length === 0 ? <span className="text-gray-300">—</span> : row.guide_slugs.length}
                      </td>
                      <td className="px-4 py-3">
                        <span className={clsx('text-[11px] px-2 py-0.5 rounded-full border font-medium', meta.color)}>{meta.label}</span>
                        {row.featured && <span className="ml-1 text-[10px] text-amber-600">⭐</span>}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          onClick={() => togglePublished(row)}
                          title={published ? 'Unpublish' : 'Publish'}
                          className={clsx(
                            'flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full border transition-colors',
                            published
                              ? 'bg-green-50 border-green-200 text-green-700 hover:bg-red-50 hover:border-red-200 hover:text-red-600'
                              : 'bg-gray-50 border-gray-200 text-gray-500 hover:bg-green-50 hover:border-green-200 hover:text-green-700'
                          )}
                        >
                          {published ? <><ToggleRight size={13} /> Live</> : <><ToggleLeft size={13} /> Off</>}
                        </button>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <button onClick={() => openEdit(row)} className="flex items-center gap-1 text-xs text-[#1D9E75] hover:underline">
                            <Pencil size={12} /> Edit
                          </button>
                          <button onClick={() => remove(row)} className="text-gray-300 hover:text-red-500 transition-colors" aria-label="Delete">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
