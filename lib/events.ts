/**
 * Events: types, categories and Vietnam-time helpers shared by the pages, the
 * forms and the API. No zod and no server imports here, so the public pages
 * stay light; the form schema is in lib/event-form.ts.
 */

export type EventCategory =
  | 'social' | 'music' | 'food' | 'sport' | 'arts' | 'wellness' | 'business' | 'family'
export type EventStatus = 'pending' | 'published' | 'hidden' | 'rejected'

export interface EventCategoryConfig {
  slug: EventCategory
  label: string
  /** Poster ground and the text colour that reads on it. */
  bg: string
  fg: string
  /** The same colour where it has to show up on white. */
  swatch: string
}

export const EVENT_CATEGORIES: EventCategoryConfig[] = [
  { slug: 'social', label: 'Social & language', bg: '#0F6E56', fg: '#FFFFFF', swatch: '#0F6E56' },
  { slug: 'music', label: 'Music & nightlife', bg: '#33429B', fg: '#FFFFFF', swatch: '#33429B' },
  { slug: 'food', label: 'Food & drink', bg: '#F5A623', fg: '#0E1E2B', swatch: '#F5A623' },
  { slug: 'sport', label: 'Sport & outdoors', bg: '#1AA5D8', fg: '#0E1E2B', swatch: '#1AA5D8' },
  { slug: 'arts', label: 'Arts & workshops', bg: '#C9432C', fg: '#FFFFFF', swatch: '#C9432C' },
  { slug: 'wellness', label: 'Wellness', bg: '#BFE3D3', fg: '#0E1E2B', swatch: '#7CC4A8' },
  { slug: 'business', label: 'Business & tech', bg: '#0E1E2B', fg: '#FFFFFF', swatch: '#5B6B76' },
  { slug: 'family', label: 'Family & kids', bg: '#FFD9C7', fg: '#0E1E2B', swatch: '#F2A587' },
]

export const EVENT_CATEGORY = Object.fromEntries(
  EVENT_CATEGORIES.map((c) => [c.slug, c])
) as Record<EventCategory, EventCategoryConfig>

export function isEventCategory(v: unknown): v is EventCategory {
  return typeof v === 'string' && v in EVENT_CATEGORY
}

export const EVENT_LANGUAGES = [
  'English', 'Vietnamese', 'French', 'German', 'Spanish', 'Russian', 'Korean', 'Japanese', 'Chinese',
] as const

// ---------------------------------------------------------------------------
// Prices and limits
// ---------------------------------------------------------------------------

/** One date of one event. An event on four Tuesdays is four dates. */
export const EVENT_DATE_PRICE_USD = 2
export const EVENT_PASS_PRICE_USD = 30
export const EVENT_PASS_USES = 50
export const EVENT_PASS_MONTHS = 12

export const EVENT_MIN_LEAD_HOURS = 48
export const EVENT_MAX_DAYS_AHEAD = 90
export const EVENT_MAX_DATES = 30
export const EVENT_TITLE_MAX = 60

/** Review time promised for events; listings and guides take longer. */
export const EVENT_REVIEW_TIME = '24 hours'

/** The homepage section needs this many different upcoming events to show. */
export const HOME_MIN_EVENTS = 3

export const dateCount = (n: number) => `${n} ${n === 1 ? 'date' : 'dates'}`

// ---------------------------------------------------------------------------
// One date of one event, as the public lists show it
// ---------------------------------------------------------------------------

export interface EventOccurrence {
  /** event_dates.id */
  id: string
  slug: string
  title: string
  category: EventCategory
  venue: string
  area: string
  priceVnd: number
  posterUrl: string | null
  /** Milliseconds since the epoch. */
  start: number
  end: number
  soldOut: boolean
  cancelled: boolean
}

export const eventPath = (slug: string) => `/events/${slug}`

export function formatEventPrice(vnd: number): string {
  return vnd === 0 ? 'Free' : `${vnd.toLocaleString('en-US')} VND`
}

// ---------------------------------------------------------------------------
// Vietnam time. UTC+7 all year, so plain arithmetic is exact and gives the
// same answer on the server and in a browser anywhere.
// ---------------------------------------------------------------------------

const VN_OFFSET = 7 * 60 * 60 * 1000
export const HOUR = 60 * 60 * 1000
export const DAY = 24 * HOUR

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
]

/** The calendar day in Vietnam, as YYYY-MM-DD. */
export const vnDay = (ms: number) => new Date(ms + VN_OFFSET).toISOString().slice(0, 10)
/** The clock time in Vietnam, as HH:MM. */
export const vnTime = (ms: number) => new Date(ms + VN_OFFSET).toISOString().slice(11, 16)
/** ISO 8601 with Vietnam's offset, for structured data. */
export const vnIso = (ms: number) => `${new Date(ms + VN_OFFSET).toISOString().slice(0, 19)}+07:00`
/** The instant of a day and time in Vietnam. */
export const vnInstant = (day: string, time: string) => Date.parse(`${day}T${time}:00+07:00`)

export function addDays(day: string, n: number): string {
  return new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10)
}

export function dayParts(day: string) {
  const d = new Date(`${day}T00:00:00Z`)
  const weekday = d.getUTCDay()
  return {
    weekday: WEEKDAYS[weekday],
    weekdayShort: WEEKDAYS[weekday].slice(0, 3),
    date: d.getUTCDate(),
    month: MONTHS[d.getUTCMonth()],
    monthShort: MONTHS[d.getUTCMonth()].slice(0, 3),
    year: d.getUTCFullYear(),
    weekend: weekday === 0 || weekday === 6,
  }
}

/** "Tue 22 Dec" */
export function formatDayShort(day: string): string {
  const p = dayParts(day)
  return `${p.weekdayShort} ${p.date} ${p.monthShort}`
}

/** "Tuesday 22 December" */
export function formatDayLong(day: string): string {
  const p = dayParts(day)
  return `${p.weekday} ${p.date} ${p.month}`
}

export const formatTimeRange = (start: number, end: number) => `${vnTime(start)} – ${vnTime(end)}`

export const isOnNow = (o: { start: number; end: number; cancelled?: boolean }, now: number) =>
  !o.cancelled && o.start <= now && now < o.end

/** "On now", "Tonight", "Today", "Tomorrow" or "Thu 24 Dec". */
export function whenLabel(o: { start: number; end: number; cancelled?: boolean }, now: number): string {
  if (isOnNow(o, now)) return 'On now'
  const day = vnDay(o.start)
  const today = vnDay(now)
  if (day === today) return vnTime(o.start) >= '17:00' ? 'Tonight' : 'Today'
  if (day === addDays(today, 1)) return 'Tomorrow'
  return formatDayShort(day)
}

/** Saturday and Sunday of this week; on a Sunday, just that Sunday. */
export function weekendDays(now: number): string[] {
  const today = vnDay(now)
  const weekday = new Date(`${today}T00:00:00Z`).getUTCDay()
  if (weekday === 0) return [today]
  const saturday = addDays(today, 6 - weekday)
  return [saturday, addDays(saturday, 1)]
}

/** The next date of each event, in order: a weekly event shows up once. */
export function nextPerEvent(list: EventOccurrence[]): EventOccurrence[] {
  const seen = new Set<string>()
  return list.filter((o) => !seen.has(o.slug) && seen.add(o.slug))
}

/** What the "today" sheet shows: today's dates, or the next day that has any. */
export function todaySheet(list: EventOccurrence[], now: number): { day: string; items: EventOccurrence[] } {
  const today = vnDay(now)
  const live = list.filter((o) => o.end > now)
  // Something that began last night and is still going belongs to tonight's list.
  const items = live.filter((o) => isOnNow(o, now) || vnDay(o.start) === today)
  if (items.length > 0) return { day: today, items }
  if (live.length === 0) return { day: today, items: [] }
  const day = vnDay(live[0].start)
  return { day, items: live.filter((o) => vnDay(o.start) === day) }
}

/** Start and end of each day. An end before the start means the next morning. */
export function eventTimes(days: string[], startTime: string, endTime: string): { start: number; end: number }[] {
  return days.map((day) => ({
    start: vnInstant(day, startTime),
    end: vnInstant(endTime <= startTime ? addDays(day, 1) : day, endTime),
  }))
}

// ---------------------------------------------------------------------------
// Links
// ---------------------------------------------------------------------------

/**
 * Turns what a host types into a link: a full URL stays, a phone number
 * becomes a WhatsApp link. null when it is neither. A number with no country
 * code is only understood in the Vietnamese form, 0xxx.
 */
export function contactToUrl(raw: string): string | null {
  const v = raw.trim()
  if (/^https?:\/\//i.test(v)) {
    try {
      return new URL(v).href
    } catch {
      return null
    }
  }
  if (!/^\+?[\d\s().-]+$/.test(v)) return null
  let digits = v.replace(/\D/g, '')
  if (v.startsWith('+')) { /* already international */ }
  else if (digits.startsWith('00')) digits = digits.slice(2)
  else if (digits.startsWith('0')) digits = `84${digits.slice(1)}`
  else if (!digits.startsWith('84')) return null
  return digits.length >= 9 && digits.length <= 15 ? `https://wa.me/${digits}` : null
}

export function contactKind(url: string): 'whatsapp' | 'zalo' | 'link' {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '')
    if (host === 'wa.me' || host === 'chat.whatsapp.com' || host === 'api.whatsapp.com') return 'whatsapp'
    if (host === 'zalo.me' || host.endsWith('.zalo.me')) return 'zalo'
  } catch {
    // Not a URL we can read: treat it as a plain link.
  }
  return 'link'
}

const calStamp = (ms: number) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, '')

export interface CalendarEntry {
  uid: string
  title: string
  location: string
  details: string
  url: string
  start: number
  end: number
}

export function googleCalendarUrl(e: CalendarEntry): string {
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: e.title,
    dates: `${calStamp(e.start)}/${calStamp(e.end)}`,
    location: e.location,
    details: `${e.details}\n\n${e.url}`,
  })
  return `https://calendar.google.com/calendar/render?${params}`
}

const icsText = (s: string) =>
  s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n')

/** Lines over 75 bytes must be folded; counted in bytes, never inside a character. */
function foldLine(line: string): string {
  const out: string[] = []
  let current = ''
  let bytes = 0
  for (const ch of line) {
    const size = new TextEncoder().encode(ch).length
    if (bytes + size > 74) {
      out.push(current)
      current = ' '
      bytes = 1
    }
    current += ch
    bytes += size
  }
  out.push(current)
  return out.join('\r\n')
}

export function icsFile(e: CalendarEntry, now: number): string {
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Expats Da Nang//Events//EN',
    'BEGIN:VEVENT',
    `UID:${e.uid}@expatsdanang.com`,
    `DTSTAMP:${calStamp(now)}`,
    `DTSTART:${calStamp(e.start)}`,
    `DTEND:${calStamp(e.end)}`,
    `SUMMARY:${icsText(e.title)}`,
    `LOCATION:${icsText(e.location)}`,
    `DESCRIPTION:${icsText(`${e.details}\n\n${e.url}`)}`,
    `URL:${e.url}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].map(foldLine).join('\r\n') + '\r\n'
}
