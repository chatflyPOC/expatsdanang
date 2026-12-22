import { z } from 'zod'
import { DISTRICTS } from '@/types/directory'
import {
  DAY, EVENT_CATEGORIES, EVENT_LANGUAGES, EVENT_MAX_DATES, EVENT_MAX_DAYS_AHEAD, EVENT_MIN_LEAD_HOURS,
  EVENT_TITLE_MAX, HOUR, contactToUrl, eventTimes, type EventCategory,
} from '@/lib/events'

/**
 * The event form, checked the same way in the browser and in the API. Used by
 * the paid order form, the year pass page and the admin.
 */

/** http(s) only: these values end up in public href attributes. */
const httpUrl = z.url({ protocol: /^https?$/, error: 'Enter a full link starting with https://' })
const optionalHttpUrl = z.union([httpUrl, z.literal('')]).optional()
const enumOf = <T extends string>(values: readonly T[], message?: string) => z.enum(values as [T, ...T[]], message)

const day = z.string().refine((v) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(v)) return false
  const d = new Date(`${v}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().startsWith(v)
}, 'Choose a date')
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'Choose a time')

const contact = z.string().trim().max(300).transform((v, ctx) => {
  const url = contactToUrl(v)
  if (url) return url
  ctx.addIssue({ code: 'custom', message: 'Enter a WhatsApp number (+84 …) or a full link starting with https://' })
  return z.NEVER
})

const base = z.object({
  title: z.string().trim().min(3, 'Give the event a name').max(EVENT_TITLE_MAX, `Keep it under ${EVENT_TITLE_MAX} characters`),
  category: enumOf(EVENT_CATEGORIES.map((c) => c.slug), 'Choose a type'),
  description: z.string().trim().min(40, 'At least 40 characters: what happens, and who it suits').max(1500),

  dates: z.array(day)
    .min(1, 'Choose a date')
    .max(EVENT_MAX_DATES, `Up to ${EVENT_MAX_DATES} dates`)
    .refine((v) => new Set(v).size === v.length, 'Two of these dates are the same'),
  start_time: time,
  end_time: time,

  venue: z.string().trim().min(2, 'Where is it?').max(100),
  district: enumOf(DISTRICTS.map((d) => d.value), 'Choose an area'),
  maps_url: httpUrl,

  price_vnd: z.number('Enter the price in VND').int('Whole VND only').min(0).max(100_000_000),
  price_note: z.string().trim().max(80).optional(),
  languages: z.array(enumOf(EVENT_LANGUAGES)).min(1, 'Choose at least one language').max(EVENT_LANGUAGES.length),
  solo_friendly: z.boolean().default(false),

  host_name: z.string().trim().min(2, 'Who is hosting?').max(100),
  contact,
  poster_url: optionalHttpUrl,
})

function checkTimes(v: { start_time: string; end_time: string }, ctx: z.RefinementCtx) {
  if (v.end_time === v.start_time) {
    ctx.addIssue({ code: 'custom', path: ['end_time'], message: 'The end time must differ from the start' })
  } else if (v.end_time < v.start_time && v.end_time > '08:00') {
    // Past midnight is normal for a party; 19:00 to 09:00 is a typing slip.
    ctx.addIssue({ code: 'custom', path: ['end_time'], message: 'The event ends before it starts' })
  }
}

export const eventSchema = base.superRefine(checkTimes)

/** An event the team adds itself: it names its source, and may have no contact. */
export const editorialEventSchema = base
  .extend({ contact: z.union([z.literal(''), contact]).optional(), source_url: httpUrl })
  .superRefine(checkTimes)

export const eventPassSchema = z.object({
  host_name: z.string().trim().min(2, 'The name expats will see').max(100),
})

export const eventPromiseSchema = z.object({
  details_ok: z.literal(true, 'Please confirm the details'),
  permits_ok: z.literal(true, 'Please confirm this'),
})

export type EventFormIn = z.input<typeof eventSchema> & { source_url?: string }
export type EventInput = z.output<typeof eventSchema>
export type EditorialEventInput = z.output<typeof editorialEventSchema>

export const EMPTY_EVENT = {
  title: '', description: '', dates: [''], start_time: '19:00', end_time: '21:00',
  venue: '', maps_url: '', price_vnd: 0, price_note: '', languages: ['English'] as EventInput['languages'],
  solo_friendly: false, host_name: '', contact: '', poster_url: '',
}

/**
 * The dates a host may choose. A new event needs time for review; an edit
 * only has to be in the future, or fixing a typo the day before would fail.
 */
export function checkEventDates(
  v: Pick<EventInput, 'dates' | 'start_time' | 'end_time'>, now: number, { isNew }: { isNew: boolean }
): string | null {
  for (const { start } of eventTimes(v.dates, v.start_time, v.end_time)) {
    if (isNew && start < now + EVENT_MIN_LEAD_HOURS * HOUR) {
      return `Send events at least ${EVENT_MIN_LEAD_HOURS} hours before they start, so we have time to check them`
    }
    if (start <= now) return 'This date has already passed'
    if (start > now + EVENT_MAX_DAYS_AHEAD * DAY) return `Dates can be up to ${EVENT_MAX_DAYS_AHEAD} days ahead`
  }
  return null
}

const nullIfEmpty = (v: string | undefined | null) => (v ? v : null)

/** The form's values as `events` columns (see insert_event and update_event). */
export function toEventRow(v: Omit<EventInput, 'contact'> & { contact?: string; source_url?: string }) {
  return {
    title: v.title,
    category: v.category as EventCategory,
    description: v.description,
    venue: v.venue,
    district: v.district as string,
    district_label: DISTRICTS.find((d) => d.value === v.district)!.label as string,
    maps_url: v.maps_url,
    price_vnd: v.price_vnd,
    price_note: nullIfEmpty(v.price_note),
    languages: v.languages as string[],
    solo_friendly: v.solo_friendly,
    host_name: v.host_name,
    contact_url: nullIfEmpty(v.contact),
    poster_url: nullIfEmpty(v.poster_url),
    source_url: nullIfEmpty(v.source_url),
  }
}

export type EventRowFields = ReturnType<typeof toEventRow>

/** `ids` pairs each date with the row it moves; without one, a date is new. */
export function toDateRows(v: Pick<EventInput, 'dates' | 'start_time' | 'end_time'>, ids: (string | null)[] = []) {
  return eventTimes(v.dates, v.start_time, v.end_time).map(({ start, end }, i) => ({
    ...(ids[i] ? { id: ids[i] } : {}),
    starts_at: new Date(start).toISOString(),
    ends_at: new Date(end).toISOString(),
  }))
}

export type EventDateRowInput = ReturnType<typeof toDateRows>[number]
