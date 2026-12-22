import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createAdminClient } from '@/lib/supabase/server'
import { DISTRICTS } from '@/types/directory'
import { LIFETIME, orderTitle } from '@/lib/advertise'
import type { ListingInput, GuideInput, SubmissionKind, SubmissionStatus } from '@/lib/advertise'
import { toDateRows, toEventRow, type EventInput } from '@/lib/event-form'
import { EVENT_PASS_USES, eventPath } from '@/lib/events'
import { newPassToken, passPath, revalidateEvents, uniqueEventSlug } from '@/lib/events-server'
import { addMonths, requireAdmin, slugify, submissionImagePrefix } from '@/lib/advertise-server'
import {
  OrderEmailData, sendOrderPaid, sendOrderPublished, sendOrderRejected, sendPassActivated,
} from '@/lib/advertise-email'
import { renderTiptapDoc } from '@/lib/tiptap-render'

/**
 * Admin actions on a paid submission: confirm payment, publish (which emails
 * the business its approval and link), resend that email, reject, cancel, or
 * keep notes. Every status change is conditional on the status the
 * admin was looking at, so a double click cannot publish twice.
 */

type Submission = {
  id: string
  code: string
  kind: SubmissionKind
  status: SubmissionStatus
  price_usd: number
  amount_vnd: number
  duration_months: number
  contact_name: string
  contact_email: string
  contact_phone: string | null
  payload: Record<string, unknown>
  public_path: string | null
  expires_at: string | null
}

type Action =
  | { action: 'mark_paid'; payment_ref?: string }
  | { action: 'publish' }
  | { action: 'resend_published_email' }
  | { action: 'reject'; note: string }
  | { action: 'cancel' }
  | { action: 'notes'; admin_notes: string }

function emailData(s: Submission): OrderEmailData {
  return {
    id: s.id, code: s.code, kind: s.kind, title: orderTitle(s.kind, s.payload),
    dates: Array.isArray(s.payload.dates) ? s.payload.dates.length : undefined,
    price_usd: Number(s.price_usd), amount_vnd: s.amount_vnd, duration_months: s.duration_months,
    contact_name: s.contact_name, contact_email: s.contact_email, contact_phone: s.contact_phone,
  }
}

/** First free slug: base, base-2, base-3… */
async function uniqueSlug(supabase: SupabaseClient, table: 'businesses' | 'guides', base: string) {
  const root = base || 'untitled'
  const { data } = await supabase.from(table).select('slug').like('slug', `${root}%`)
  const taken = new Set((data ?? []).map((r: { slug: string }) => r.slug))
  if (!taken.has(root)) return root
  for (let n = 2; ; n++) if (!taken.has(`${root}-${n}`)) return `${root}-${n}`
}

const nullIfEmpty = (v: unknown) => (typeof v === 'string' && v.trim() === '' ? null : v ?? null)

async function createBusiness(supabase: SupabaseClient, s: Submission, expires: Date | null) {
  const p = s.payload as unknown as Omit<ListingInput, 'images_rights'>
  const district = DISTRICTS.find((d) => d.value === p.district)
  if (!district) throw new Error(`Unknown district ${p.district}`)
  const slug = await uniqueSlug(supabase, 'businesses', slugify(`${p.name} ${district.label}`))
  const { data, error } = await supabase
    .from('businesses')
    .insert({
      slug,
      name: p.name,
      category: p.category,
      short_description: p.short_description,
      description: nullIfEmpty(p.description),
      district: district.value,
      district_label: district.label,
      address: p.address,
      maps_url: p.maps_url,
      hours: nullIfEmpty(p.hours),
      phone: nullIfEmpty(p.phone),
      zalo: nullIfEmpty(p.zalo),
      website: nullIfEmpty(p.website),
      facebook: nullIfEmpty(p.facebook),
      email: nullIfEmpty(p.email),
      // Self-reported by the owner. Shown, but never as a verified fact.
      english_level: nullIfEmpty(p.english_level),
      price_level: p.price_level ?? null,
      payment_methods: p.payment_methods ?? [],
      amenities: p.amenities ?? [],
      good_for: p.good_for ?? [],
      images: p.images,
      cover_image_index: 0,
      verified: false,
      status: 'published',
      listing_source: 'owner',
      listing_expires_at: expires?.toISOString() ?? null,
      owner_name: s.contact_name,
      owner_phone: s.contact_phone,
      admin_notes: `Paid listing, order ${s.code} (${s.contact_email})`,
    })
    .select('id, slug, category')
    .single()
  if (error) throw error
  return {
    column: 'business_id' as const,
    rowId: data.id as string,
    path: `/directory/${data.category}/${data.slug}`,
    revalidate: ['/', '/directory', `/directory/${data.category}`, `/directory/${data.category}/${data.slug}`, '/sitemap.xml'],
    undo: () => supabase.from('businesses').delete().eq('id', data.id),
  }
}

async function createGuide(supabase: SupabaseClient, s: Submission, expires: Date | null) {
  const p = s.payload as unknown as Omit<GuideInput, 'original_content' | 'sponsored_label'>
  // Re-rendered from the document rather than trusting the stored HTML.
  const rendered = renderTiptapDoc(p.content_json, { imagePrefix: submissionImagePrefix() })
  const slug = await uniqueSlug(supabase, 'guides', slugify(p.title))
  const now = new Date().toISOString()
  const { data, error } = await supabase
    .from('guides')
    .insert({
      slug,
      title: p.title,
      excerpt: p.excerpt,
      category: p.category,
      content_html: rendered.html,
      meta_title: p.title,
      meta_description: p.excerpt.slice(0, 160),
      og_image_url: p.cover_image,
      read_time: `${Math.max(1, Math.ceil(rendered.words / 200))} min read`,
      status: 'published',
      published_at: now,
      author_name: p.author_name,
      author_title: p.author_title,
      author_bio: p.author_bio,
      author_avatar_url: nullIfEmpty(p.author_avatar_url),
      key_takeaways: p.key_takeaways ?? [],
      faqs: p.faqs ?? [],
      sources: [],
      sponsored: true,
      sponsor_name: p.business_name,
      sponsor_url: p.business_url,
      sponsored_until: expires?.toISOString() ?? null,
    })
    .select('id, slug')
    .single()
  if (error) throw error
  return {
    column: 'guide_id' as const,
    rowId: data.id as string,
    path: `/guides/${data.slug}`,
    revalidate: ['/guides', `/guides/${data.slug}`, '/sitemap.xml'],
    undo: () => supabase.from('guides').delete().eq('id', data.id),
  }
}

async function createEvent(supabase: SupabaseClient, s: Submission) {
  const p = s.payload as unknown as EventInput
  const slug = await uniqueEventSlug(supabase, slugify(p.title))
  const { data, error } = await supabase.rpc('insert_event', {
    p_event: { ...toEventRow(p), slug, source: 'host', status: 'published', submission_id: s.id },
    p_dates: toDateRows(p),
  })
  if (error) throw error
  return { id: data as string, path: eventPath(slug) }
}

/**
 * Money for a year pass has arrived: create it and email its private link.
 * There is nothing to review, so the order goes straight to 'published'.
 */
async function activatePass(supabase: SupabaseClient, s: Submission) {
  const token = newPassToken()
  const expires = addMonths(new Date(), s.duration_months)
  const { data, error } = await supabase
    .from('event_passes')
    .insert({
      token,
      submission_id: s.id,
      host_name: orderTitle(s.kind, s.payload),
      contact_name: s.contact_name,
      contact_email: s.contact_email,
      contact_phone: s.contact_phone,
      total_uses: EVENT_PASS_USES,
      expires_at: expires.toISOString(),
    })
    .select('id')
    .single()
  if (error) throw error
  return { id: data.id as string, path: passPath(token), expires_at: expires.toISOString() }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin()
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status })

  const { id } = await params
  let body: Action
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid request' }, { status: 400 })
  }

  const supabase = createAdminClient()
  const { data: sub, error: loadError } = await supabase.from('submissions').select('*').eq('id', id).single()
  if (loadError || !sub) return NextResponse.json({ error: 'Submission not found' }, { status: 404 })
  const s = sub as Submission

  /** Moves status only if it is still `from`; returns false if someone got there first. */
  async function transition(from: SubmissionStatus[], patch: Record<string, unknown>) {
    const { data, error } = await supabase
      .from('submissions')
      .update(patch)
      .eq('id', id)
      .in('status', from)
      .select('*')
    if (error) throw error
    return data?.[0] ?? null
  }

  const conflict = () =>
    NextResponse.json({ error: 'This order changed in the meantime — reload and try again.' }, { status: 409 })

  try {
    switch (body.action) {
      case 'mark_paid': {
        if (s.kind === 'event_pass') {
          if (s.status !== 'pending_payment' && s.status !== 'cancelled') return conflict()
          const pass = await activatePass(supabase, s)
          const now = new Date().toISOString()
          const row = await transition(['pending_payment', 'cancelled'], {
            status: 'published',
            paid_at: now,
            payment_ref: body.payment_ref?.trim() || null,
            published_at: now,
            public_path: pass.path,
            expires_at: pass.expires_at,
          })
          if (!row) {
            await supabase.from('event_passes').delete().eq('id', pass.id)
            return conflict()
          }
          const emailed = await sendPassActivated({
            ...emailData(s), public_path: pass.path, expires_at: pass.expires_at, uses: EVENT_PASS_USES,
          })
          return NextResponse.json({ submission: row, emailed })
        }
        const row = await transition(['pending_payment', 'cancelled'], {
          status: 'paid',
          paid_at: new Date().toISOString(),
          payment_ref: body.payment_ref?.trim() || null,
        })
        if (!row) return conflict()
        await sendOrderPaid(emailData(s))
        return NextResponse.json({ submission: row })
      }

      case 'publish': {
        if (s.status !== 'paid' || s.kind === 'event_pass') return conflict()
        if (s.kind === 'event') {
          const event = await createEvent(supabase, s)
          const row = await transition(['paid'], {
            status: 'published', public_path: event.path, published_at: new Date().toISOString(),
          })
          if (!row) {
            await supabase.from('events').delete().eq('id', event.id)
            return conflict()
          }
          revalidateEvents()
          const emailed = await sendOrderPublished({ ...emailData(s), public_path: event.path, expires_at: null })
          return NextResponse.json({ submission: row, emailed })
        }
        const expires = s.duration_months === LIFETIME ? null : addMonths(new Date(), s.duration_months)
        const created = s.kind === 'listing'
          ? await createBusiness(supabase, s, expires)
          : await createGuide(supabase, s, expires)
        const row = await transition(['paid'], {
          status: 'published',
          [created.column]: created.rowId,
          public_path: created.path,
          published_at: new Date().toISOString(),
          expires_at: expires?.toISOString() ?? null,
        })
        if (!row) {
          await created.undo()
          return conflict()
        }
        for (const path of created.revalidate) revalidatePath(path)
        const emailed = await sendOrderPublished({ ...emailData(s), public_path: created.path, expires_at: expires?.toISOString() ?? null })
        return NextResponse.json({ submission: row, emailed })
      }

      case 'resend_published_email': {
        if (s.status !== 'published' || !s.public_path) return conflict()
        const emailed = s.kind === 'event_pass'
          ? await sendPassActivated({
              ...emailData(s), public_path: s.public_path, expires_at: s.expires_at!, uses: EVENT_PASS_USES,
            })
          : await sendOrderPublished({ ...emailData(s), public_path: s.public_path, expires_at: s.expires_at })
        if (!emailed) return NextResponse.json({ error: 'The email could not be sent — check the Resend logs.' }, { status: 502 })
        return NextResponse.json({ submission: s, emailed })
      }

      case 'reject': {
        const note = body.note?.trim()
        if (!note) return NextResponse.json({ error: 'Write the reason the business will see' }, { status: 400 })
        const wasPaid = s.status === 'paid'
        const row = await transition(['pending_payment', 'paid'], { status: 'rejected', decision_note: note })
        if (!row) return conflict()
        await sendOrderRejected({ ...emailData(s), note, wasPaid })
        return NextResponse.json({ submission: row })
      }

      case 'cancel': {
        const row = await transition(['pending_payment'], { status: 'cancelled' })
        if (!row) return conflict()
        return NextResponse.json({ submission: row })
      }

      case 'notes': {
        const { data, error } = await supabase
          .from('submissions')
          .update({ admin_notes: body.admin_notes ?? '' })
          .eq('id', id)
          .select('*')
          .single()
        if (error) throw error
        return NextResponse.json({ submission: data })
      }

      default:
        return NextResponse.json({ error: 'Unknown action' }, { status: 400 })
    }
  } catch (e) {
    // Two publishes at once: the unique keys let one through.
    if (e && typeof e === 'object' && 'code' in e && e.code === '23505') return conflict()
    console.error('[admin/submissions]', e)
    const message = e && typeof e === 'object' && 'message' in e ? String(e.message) : 'Action failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
