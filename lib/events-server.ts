import { randomInt } from 'node:crypto'
import { revalidatePath } from 'next/cache'
import type { SupabaseClient } from '@supabase/supabase-js'
import { createAdminClient } from '@/lib/supabase/server'
import type { EventDateRowInput, EventRowFields } from '@/lib/event-form'
import type { EventCategory, EventOccurrence, EventStatus } from '@/lib/events'

/**
 * Server-side reads of events. The tables have no public policy, so these use
 * the service role and name their columns: an event row also carries its order,
 * its pass and unreviewed edits, none of which may reach a public page.
 */

const LIST_COLUMNS = 'slug, title, category, venue, district_label, price_vnd, poster_url'
const DETAIL_COLUMNS =
  'id, slug, title, category, description, venue, district, district_label, maps_url, price_vnd, price_note, ' +
  'languages, solo_friendly, host_name, contact_url, poster_url, source, source_url, updated_at'

interface ListRow {
  id: string
  starts_at: string
  ends_at: string
  status: 'scheduled' | 'cancelled'
  sold_out: boolean
  events: {
    slug: string
    title: string
    category: EventCategory
    venue: string
    district_label: string
    price_vnd: number
    poster_url: string | null
  }
}

/**
 * Every date that has not ended, soonest first. An unreachable database gives
 * an empty calendar rather than a failed build, like the other public lists.
 */
export async function getUpcomingOccurrences(): Promise<EventOccurrence[]> {
  try {
    const { data, error } = await createAdminClient()
      .from('event_dates')
      .select(`id, starts_at, ends_at, status, sold_out, events!inner(${LIST_COLUMNS})`)
      .eq('events.status', 'published')
      .gt('ends_at', new Date().toISOString())
      .order('starts_at')
      .limit(500)
    if (error) {
      console.error('[events] getUpcomingOccurrences:', error.message)
      return []
    }
    return (data as unknown as ListRow[]).map((r) => ({
      id: r.id,
      slug: r.events.slug,
      title: r.events.title,
      category: r.events.category,
      venue: r.events.venue,
      area: r.events.district_label,
      priceVnd: r.events.price_vnd,
      posterUrl: r.events.poster_url,
      start: Date.parse(r.starts_at),
      end: Date.parse(r.ends_at),
      soldOut: r.sold_out,
      cancelled: r.status === 'cancelled',
    }))
  } catch (e) {
    console.error('[events] getUpcomingOccurrences failed:', e)
    return []
  }
}

export interface EventDate {
  id: string
  start: number
  end: number
  soldOut: boolean
  cancelled: boolean
}

export interface EventDetail {
  id: string
  slug: string
  title: string
  category: EventCategory
  description: string
  venue: string
  district: string
  district_label: string
  maps_url: string
  price_vnd: number
  price_note: string | null
  languages: string[]
  solo_friendly: boolean
  host_name: string
  contact_url: string | null
  poster_url: string | null
  source: 'host' | 'editorial'
  source_url: string | null
  updated_at: string
  dates: EventDate[]
}

export interface EventDateRow {
  id: string
  starts_at: string
  ends_at: string
  status: 'scheduled' | 'cancelled'
  sold_out: boolean
}

export const toEventDates = (rows: EventDateRow[]): EventDate[] =>
  rows
    .map((d) => ({
      id: d.id,
      start: Date.parse(d.starts_at),
      end: Date.parse(d.ends_at),
      soldOut: d.sold_out,
      cancelled: d.status === 'cancelled',
    }))
    .sort((a, b) => a.start - b.start)

export async function getEventBySlug(slug: string): Promise<EventDetail | null> {
  try {
    const { data, error } = await createAdminClient()
      .from('events')
      .select(`${DETAIL_COLUMNS}, event_dates(id, starts_at, ends_at, status, sold_out)`)
      .eq('slug', slug)
      .eq('status', 'published')
      .maybeSingle()
    if (error || !data) return null
    const { event_dates, ...row } = data as unknown as Omit<EventDetail, 'dates'> & { event_dates: EventDateRow[] }
    return { ...row, dates: toEventDates(event_dates) }
  } catch {
    return null
  }
}

// ---------------------------------------------------------------------------
// Year passes
// ---------------------------------------------------------------------------

export const PASS_TOKEN_RE = /^[A-Za-z0-9]{24,40}$/
const TOKEN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'

/** 32 letters and digits (about 185 bits), safe to paste into any chat app. */
export function newPassToken(): string {
  let token = ''
  for (let i = 0; i < 32; i++) token += TOKEN_ALPHABET[randomInt(TOKEN_ALPHABET.length)]
  return token
}

export const passPath = (token: string) => `/advertise/pass/${token}`

/** A pass holder's own event, with everything their form needs. */
export interface PassEvent extends EventRowFields {
  id: string
  slug: string
  status: EventStatus
  decision_note: string | null
  pending_changes: PendingChanges | null
  dates: EventDate[]
}

export interface PendingChanges {
  event: EventRowFields
  dates: EventDateRowInput[]
}

export interface EventPass {
  id: string
  token: string
  host_name: string
  contact_name: string
  contact_email: string
  total_uses: number
  used_uses: number
  expires_at: string
  status: 'active' | 'blocked'
}

/** null for an unknown token; throws if the database cannot answer. */
export async function getEventPass(token: string): Promise<EventPass | null> {
  if (!PASS_TOKEN_RE.test(token)) return null
  const { data, error } = await createAdminClient()
    .from('event_passes')
    .select('id, token, host_name, contact_name, contact_email, total_uses, used_uses, expires_at, status')
    .eq('token', token)
    .maybeSingle()
  if (error) throw new Error(`[events] getEventPass: ${error.message}`)
  return data as EventPass | null
}

export async function getPassEvents(passId: string): Promise<PassEvent[]> {
  const { data, error } = await createAdminClient()
    .from('events')
    .select(
      'id, slug, title, category, description, venue, district, district_label, maps_url, price_vnd, price_note, ' +
      'languages, solo_friendly, host_name, contact_url, poster_url, source_url, status, decision_note, pending_changes, ' +
      'event_dates(id, starts_at, ends_at, status, sold_out)'
    )
    .eq('pass_id', passId)
    .order('created_at', { ascending: false })
  if (error) throw new Error(`[events] getPassEvents: ${error.message}`)
  return (data as unknown as (Omit<PassEvent, 'dates'> & { event_dates: EventDateRow[] })[]).map(
    ({ event_dates, ...e }) => ({ ...e, dates: toEventDates(event_dates) })
  )
}

// ---------------------------------------------------------------------------
// Writes
// ---------------------------------------------------------------------------

/** First free slug: base, base-2, base-3… */
export async function uniqueEventSlug(supabase: SupabaseClient, base: string): Promise<string> {
  const root = base || 'event'
  const { data } = await supabase.from('events').select('slug').like('slug', `${root}%`)
  const taken = new Set((data ?? []).map((r: { slug: string }) => r.slug))
  if (!taken.has(root)) return root
  for (let n = 2; ; n++) if (!taken.has(`${root}-${n}`)) return `${root}-${n}`
}

/** Drops every cached page that shows events. */
export function revalidateEvents() {
  revalidatePath('/')
  revalidatePath('/events')
  revalidatePath('/events/[slug]', 'page')
  revalidatePath('/sitemap.xml')
}
