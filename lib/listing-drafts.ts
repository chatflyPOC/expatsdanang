import { BusinessCategory, CATEGORIES, DISTRICTS } from '@/types/directory'

type District = (typeof DISTRICTS)[number]['value']

/**
 * Listing drafts: the team starts a directory listing and sends the business
 * a link to finish it (/advertise/listing?draft=<token>). Shared by the admin
 * (browser), the listing page (server) and the submissions API, so it must
 * stay free of secrets.
 */

export const DRAFT_TOKEN_RE = /^[A-Za-z0-9]{12,32}$/

const TOKEN_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789'

/** 16 random characters, no look-alikes (0/O, 1/l/I). About 93 bits. */
export function newDraftToken(length = 16): string {
  const out: string[] = []
  const buf = new Uint8Array(length * 2)
  while (out.length < length) {
    crypto.getRandomValues(buf)
    for (const b of buf) {
      // Rejection sampling keeps every character equally likely.
      if (b < 256 - (256 % TOKEN_ALPHABET.length)) out.push(TOKEN_ALPHABET[b % TOKEN_ALPHABET.length])
      if (out.length === length) break
    }
  }
  return out.join('')
}

export function draftPath(token: string): string {
  return `/advertise/listing?draft=${token}`
}

/** The listing form fields a draft may fill. Photos are never part of a draft. */
export interface ListingDraftData {
  name?: string
  category?: BusinessCategory
  district?: District
  short_description?: string
  description?: string
  address?: string
  maps_url?: string
  hours?: string
  phone?: string
  zalo?: string
  website?: string
  facebook?: string
  email?: string
  english_level?: 'fluent' | 'basic' | 'none'
  price_level?: 1 | 2 | 3
}

/** Text fields and the most the listing form accepts for each. */
const TEXT_LIMITS = {
  name: 100,
  short_description: 160,
  description: 1500,
  address: 200,
  hours: 120,
  phone: 30,
  zalo: 30,
  email: 120,
} as const

const URL_FIELDS = ['maps_url', 'website', 'facebook'] as const

const isHttpUrl = (v: string) => /^https?:\/\/[^\s]+\.[^\s]+$/i.test(v)

/**
 * Keeps only fields the listing form knows, with values it accepts. Used on
 * what the admin saves and again on what the listing page loads, so a draft
 * edited by hand in the database cannot break the form.
 */
export function sanitizeDraftData(raw: unknown): ListingDraftData {
  if (!raw || typeof raw !== 'object') return {}
  const r = raw as Record<string, unknown>
  const out: ListingDraftData = {}

  for (const [key, max] of Object.entries(TEXT_LIMITS) as [keyof typeof TEXT_LIMITS, number][]) {
    const v = r[key]
    if (typeof v === 'string' && v.trim()) out[key] = v.trim().slice(0, max)
  }
  for (const key of URL_FIELDS) {
    const v = r[key]
    if (typeof v === 'string' && isHttpUrl(v.trim())) out[key] = v.trim()
  }
  const category = CATEGORIES.find((c) => c.slug === r.category)
  if (category) out.category = category.slug
  const district = DISTRICTS.find((d) => d.value === r.district)
  if (district) out.district = district.value
  if (r.english_level === 'fluent' || r.english_level === 'basic' || r.english_level === 'none') {
    out.english_level = r.english_level
  }
  const price = Number(r.price_level)
  if (price === 1 || price === 2 || price === 3) out.price_level = price
  return out
}

// ---------------------------------------------------------------------------
// Parsing a pasted draft
// ---------------------------------------------------------------------------

/** "Key: value" lines the parser understands, by the lower-cased key. */
const LINE_KEYS: Record<string, keyof ListingDraftData> = {
  name: 'name',
  'business name': 'name',
  tagline: 'short_description',
  'short description': 'short_description',
  'one-line description': 'short_description',
  description: 'description',
  about: 'description',
  category: 'category',
  type: 'category',
  area: 'district',
  district: 'district',
  neighbourhood: 'district',
  neighborhood: 'district',
  address: 'address',
  location: 'address',
  'google maps': 'maps_url',
  maps: 'maps_url',
  map: 'maps_url',
  'maps link': 'maps_url',
  hours: 'hours',
  'opening hours': 'hours',
  phone: 'phone',
  tel: 'phone',
  hotline: 'phone',
  zalo: 'zalo',
  email: 'email',
  website: 'website',
  web: 'website',
  facebook: 'facebook',
  fb: 'facebook',
  english: 'english_level',
  'english level': 'english_level',
  price: 'price_level',
  'price level': 'price_level',
}

/** Words that point at a category when the label itself does not match. */
const CATEGORY_WORDS: Record<string, string[]> = {
  healthcare: ['health', 'clinic', 'dental', 'dentist', 'doctor', 'hospital', 'medical', 'pharmacy'],
  'cafe-coworking': ['cafe', 'café', 'coffee', 'cowork'],
  fitness: ['gym', 'fitness', 'yoga', 'pilates', 'crossfit', 'muay'],
  restaurants: ['restaurant', 'food', 'dining', 'bistro', 'eatery'],
  education: ['school', 'lesson', 'class', 'language', 'education', 'kindergarten', 'tutor'],
  beauty: ['salon', 'spa', 'beauty', 'hair', 'nail', 'massage', 'barber'],
  pets: ['vet', 'pet', 'animal', 'grooming'],
  essentials: ['laundry', 'repair', 'everyday', 'service'],
}

function matchCategory(value: string): string | undefined {
  const v = value.trim().toLowerCase()
  if (!v) return undefined
  const exact = CATEGORIES.find((c) => c.label.toLowerCase() === v || c.slug === v)
  if (exact) return exact.slug
  const partial = CATEGORIES.find((c) => c.label.toLowerCase().includes(v) || v.includes(c.label.toLowerCase()))
  if (partial) return partial.slug
  for (const [slug, words] of Object.entries(CATEGORY_WORDS)) {
    if (words.some((w) => v.includes(w))) return slug
  }
  return undefined
}

function findDistrict(text: string): string | undefined {
  const lower = text.toLowerCase()
  let best: { value: string; at: number } | undefined
  for (const d of DISTRICTS) {
    const at = lower.search(new RegExp(`\\b${d.label.toLowerCase()}\\b`))
    if (at >= 0 && (!best || at < best.at)) best = { value: d.value, at }
  }
  return best?.value
}

function parseEnglish(value: string): ListingDraftData['english_level'] {
  const v = value.toLowerCase()
  if (/fluent|good|conversation/.test(v)) return 'fluent'
  if (/basic|some|simple/.test(v)) return 'basic'
  if (/none|no english|vietnamese only/.test(v)) return 'none'
  return undefined
}

function parsePrice(value: string): ListingDraftData['price_level'] {
  const v = value.trim().toLowerCase()
  const dollars = v.match(/^\$+$/)?.[0].length
  const n = dollars ?? (/budget|cheap/.test(v) ? 1 : /mid/.test(v) ? 2 : /premium|high|expensive/.test(v) ? 3 : Number(v))
  return n === 1 || n === 2 || n === 3 ? n : undefined
}

export interface ParsedDraft {
  data: ListingDraftData
  /** What the admin should look at: guesses and values that were not understood. */
  notes: string[]
}

/**
 * Turns a pasted draft into listing fields. Expects the shape the team writes:
 *
 *   DRAFT LISTING
 *   IVEGAN An Thuong — Plant-based café near My Khe
 *   Category: Restaurants
 *   A paragraph or two of description…
 *   Website: https://…
 *
 * The first plain line is "Name — one-line description"; "Key: value" lines
 * fill the matching field; every other line is the description. What it has
 * to guess (area, address, category) it says so in `notes`.
 */
export function parseDraftText(text: string): ParsedDraft {
  const notes: string[] = []
  const fields: Partial<Record<keyof ListingDraftData, string>> = {}
  const paragraphs: string[][] = [[]]
  let title: string | undefined

  const lines = text.replace(/\r\n?/g, '\n').split('\n').map((l) => l.trim())
  for (const line of lines) {
    if (!line) {
      if (paragraphs[paragraphs.length - 1].length) paragraphs.push([])
      continue
    }
    if (!title && /^draft(\s+listing)?\s*:?$/i.test(line)) continue

    const kv = line.match(/^([A-Za-z][A-Za-z -]{0,24}?)\s*:\s*(.+)$/)
    const key = kv ? LINE_KEYS[kv[1].trim().toLowerCase()] : undefined
    if (kv && key) {
      if (key === 'description') paragraphs[paragraphs.length - 1].push(kv[2].trim())
      else fields[key] = kv[2].trim()
      continue
    }
    if (!title && !fields.name) {
      title = line
      continue
    }
    paragraphs[paragraphs.length - 1].push(line)
  }

  if (title) {
    const [name, ...rest] = title.split(/\s+[—–-]\s+/)
    fields.name ??= name.trim()
    if (rest.length) fields.short_description ??= rest.join(' — ').trim()
  }
  const description = paragraphs.map((p) => p.join(' ')).filter(Boolean).join('\n\n')
  if (description) fields.description ??= description

  const data: Record<string, unknown> = { ...fields }

  if (fields.category) {
    const slug = matchCategory(fields.category)
    if (slug) data.category = slug
    else notes.push(`Category “${fields.category}” was not recognised. Choose one.`)
  } else {
    const slug = matchCategory(`${fields.name ?? ''} ${fields.short_description ?? ''}`)
    if (slug) {
      data.category = slug
      notes.push('Category guessed from the name. Check it.')
    }
  }

  if (fields.district) {
    const d = findDistrict(fields.district)
    if (d) data.district = d
    else notes.push(`Area “${fields.district}” was not recognised. Choose one.`)
  } else {
    const d =
      findDistrict(fields.name ?? '') ?? findDistrict(fields.address ?? '') ??
      findDistrict(fields.short_description ?? '') ?? findDistrict(fields.description ?? '')
    if (d) {
      data.district = d
      notes.push('Area guessed from the text. Check it.')
    }
  }

  if (!fields.address && fields.description) {
    const m = fields.description.match(/\b(?:is at|is located at|located at|address is)\s+([^.]*\d[^.]*)\./i)
    if (m) {
      data.address = m[1].trim()
      notes.push('Address taken from the description. Check it.')
    }
  }

  // "facebook.com/page" written without the scheme is still a link.
  for (const key of URL_FIELDS) {
    const v = data[key]
    if (typeof v === 'string' && !/^https?:\/\//i.test(v) && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(v)) {
      data[key] = `https://${v}`
    }
  }
  // A Facebook page given as the website belongs in the Facebook field.
  if (typeof data.website === 'string' && /facebook\.com|fb\.com/i.test(data.website) && !data.facebook) {
    data.facebook = data.website
    delete data.website
  }
  for (const key of URL_FIELDS) {
    const v = data[key]
    if (typeof v === 'string' && !isHttpUrl(v)) notes.push(`“${v}” is not a full link starting with https://, so it was left out.`)
  }

  if (fields.english_level) data.english_level = parseEnglish(fields.english_level)
  if (fields.price_level) data.price_level = parsePrice(fields.price_level)

  const clean = sanitizeDraftData(data)
  if (clean.short_description && clean.short_description.length < 20) {
    notes.push('The one-line description is under 20 characters; the business will be asked for more.')
  }
  if (fields.description && fields.description.length > TEXT_LIMITS.description) {
    notes.push(`The description was cut to ${TEXT_LIMITS.description} characters.`)
  }
  if (!clean.name) notes.push('No business name found. The first line should be the name.')
  return { data: clean, notes }
}
