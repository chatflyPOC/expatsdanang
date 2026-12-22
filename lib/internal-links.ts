import type { GuideMeta } from '@/lib/guides'
import type { BusinessCategory } from '@/types/directory'

/**
 * The site's internal link map.
 *
 * Every guide, service, hub and directory category names the pages a reader needs
 * next, so links follow topics rather than "whatever comes first in the list" —
 * which used to send most sidebar links to the same three guides per category.
 *
 * Guides are listed by slug and resolved against the live ones, so a guide that is
 * unpublished drops out instead of leaving a dead link. A guide page shows the
 * first three live ones, so a slug can be listed here before its guide is published.
 */

export interface PageLink {
  href: string
  title: string
  text: string
}

const PAGES = {
  housing: { href: '/housing', title: 'Apartments and houses for rent', text: 'Current listings with rent, deposit and fees.' },
  motorbikes: { href: '/motorbike-rental', title: 'Motorbikes for rent', text: 'Scooters and manual bikes by the day, week or month.' },
  airport: { href: '/services/airport-transfer', title: 'Airport transfer', text: 'A driver waiting at arrivals, at a fixed price.' },
  bank: { href: '/services/bank-account', title: 'Bank account setup', text: 'Help with the forms, translation and branch visit.' },
  visa: { href: '/services/visa-documents', title: 'Visa and documents', text: 'E-visas, residence cards, registration and notarization.' },
  translation: { href: '/services/translation', title: 'Translation services', text: 'Leases, official documents and interpreters.' },
  healthcare: { href: '/directory/healthcare', title: 'Clinics and hospitals', text: 'Healthcare places in our Da Nang directory.' },
  cafes: { href: '/directory/cafe-coworking', title: 'Cafes and coworking spaces', text: 'Places to work from in Da Nang.' },
  fitness: { href: '/directory/fitness', title: 'Gyms and fitness studios', text: 'Gyms, yoga and climbing in Da Nang.' },
  restaurants: { href: '/directory/restaurants', title: 'Restaurants', text: 'Places to eat from our directory.' },
  directory: { href: '/directory', title: 'Expat directory', text: 'Businesses in Da Nang that foreigners use.' },
  stories: { href: '/stories', title: 'Expat stories', text: 'People who live here on costs, homes and daily life.' },
  faq: { href: '/faq', title: 'Frequently asked questions', text: 'Short answers about our services.' },
} satisfies Record<string, PageLink>

type PageKey = keyof typeof PAGES

export interface LinkSet {
  guides: string[]
  pages: PageKey[]
}

const GUIDE_LINKS: Record<string, LinkSet> = {
  'opening-bank-account-da-nang': { guides: ['visa-options-da-nang', 'cost-of-living-da-nang', 'moving-to-da-nang'], pages: ['bank', 'translation'] },
  'visa-options-da-nang': { guides: ['moving-to-da-nang', 'opening-bank-account-da-nang', 'digital-nomad-da-nang'], pages: ['visa', 'translation'] },
  'best-neighborhoods-da-nang-expats': { guides: ['apartment-for-rent-da-nang', 'house-for-rent-da-nang', 'renting-in-da-nang-during-tet', 'cost-of-living-da-nang'], pages: ['housing', 'restaurants'] },
  'getting-around-da-nang': { guides: ['motorbike-rental-da-nang', 'self-drive-car-rental-da-nang', 'motorbike-rental-deposit-passport-da-nang', 'car-with-driver-da-nang'], pages: ['motorbikes', 'airport'] },
  'cost-of-living-da-nang': { guides: ['best-neighborhoods-da-nang-expats', 'furnished-apartment-da-nang-long-term', 'opening-bank-account-da-nang'], pages: ['housing', 'stories'] },
  'healthcare-da-nang': { guides: ['is-da-nang-safe', 'living-in-da-nang', 'cost-of-living-da-nang'], pages: ['healthcare', 'translation'] },
  'apartment-for-rent-da-nang': { guides: ['furnished-apartment-da-nang-long-term', 'house-for-rent-da-nang', 'renting-in-da-nang-during-tet', 'best-neighborhoods-da-nang-expats'], pages: ['housing', 'translation'] },
  'house-for-rent-da-nang': { guides: ['apartment-for-rent-da-nang', 'best-neighborhoods-da-nang-expats', 'moving-to-da-nang'], pages: ['housing', 'translation'] },
  'furnished-apartment-da-nang-long-term': { guides: ['apartment-for-rent-da-nang', 'house-for-rent-da-nang', 'renting-in-da-nang-during-tet', 'digital-nomad-da-nang'], pages: ['housing', 'translation'] },
  'motorbike-rental-da-nang': { guides: ['scooter-rental-da-nang', 'monthly-motorbike-rental-da-nang', 'motorbike-rental-deposit-passport-da-nang', 'vietnamese-driving-licence-da-nang'], pages: ['motorbikes', 'stories'] },
  'scooter-rental-da-nang': { guides: ['motorbike-rental-da-nang', 'monthly-motorbike-rental-da-nang', 'motorbike-rental-deposit-passport-da-nang', 'getting-around-da-nang'], pages: ['motorbikes', 'airport'] },
  'monthly-motorbike-rental-da-nang': { guides: ['scooter-rental-da-nang', 'vietnamese-driving-licence-da-nang', 'motorbike-rental-deposit-passport-da-nang', 'cost-of-living-da-nang'], pages: ['motorbikes', 'housing'] },
  'living-in-da-nang': { guides: ['moving-to-da-nang', 'healthcare-da-nang', 'expat-life-da-nang'], pages: ['housing', 'directory'] },
  'digital-nomad-da-nang': { guides: ['coworking-da-nang', 'furnished-apartment-da-nang-long-term', 'visa-options-da-nang'], pages: ['cafes', 'visa'] },
  'moving-to-da-nang': { guides: ['visa-options-da-nang', 'opening-bank-account-da-nang', 'renting-in-da-nang-during-tet', 'healthcare-da-nang'], pages: ['airport', 'visa'] },
  'coworking-da-nang': { guides: ['digital-nomad-da-nang', 'da-nang-expat-groups-meetups', 'best-neighborhoods-da-nang-expats'], pages: ['cafes', 'housing'] },
  'expat-life-da-nang': { guides: ['making-friends-in-da-nang', 'da-nang-expat-groups-meetups', 'is-da-nang-safe'], pages: ['stories', 'restaurants'] },
  'self-drive-car-rental-da-nang': { guides: ['vietnamese-driving-licence-da-nang', 'car-with-driver-da-nang', 'day-trips-from-da-nang-by-car'], pages: ['motorbikes', 'airport'] },
  'vietnamese-driving-licence-da-nang': { guides: ['self-drive-car-rental-da-nang', 'motorbike-rental-da-nang', 'motorbike-rental-deposit-passport-da-nang', 'visa-options-da-nang'], pages: ['translation', 'motorbikes'] },
  'car-with-driver-da-nang': { guides: ['day-trips-from-da-nang-by-car', 'self-drive-car-rental-da-nang', 'getting-around-da-nang'], pages: ['airport', 'motorbikes'] },
  'day-trips-from-da-nang-by-car': { guides: ['car-with-driver-da-nang', 'self-drive-car-rental-da-nang', 'scooter-rental-da-nang'], pages: ['motorbikes', 'stories'] },
  'da-nang-expat-groups-meetups': { guides: ['making-friends-in-da-nang', 'expat-life-da-nang', 'coworking-da-nang'], pages: ['fitness', 'stories'] },
  'making-friends-in-da-nang': { guides: ['da-nang-expat-groups-meetups', 'expat-life-da-nang', 'coworking-da-nang'], pages: ['fitness', 'cafes'] },
  'is-da-nang-safe': { guides: ['healthcare-da-nang', 'living-in-da-nang', 'getting-around-da-nang'], pages: ['healthcare', 'stories'] },
  'motorbike-rental-deposit-passport-da-nang': { guides: ['getting-around-da-nang', 'vietnamese-driving-licence-da-nang', 'motorbike-rental-da-nang'], pages: ['motorbikes', 'airport'] },
  'renting-in-da-nang-during-tet': { guides: ['best-neighborhoods-da-nang-expats', 'cost-of-living-da-nang', 'visa-options-da-nang'], pages: ['housing', 'motorbikes', 'airport'] },
}

/** For a guide the map does not know yet, e.g. one posted through /api/guides. */
const CATEGORY_PAGES: Record<string, PageKey[]> = {
  Banking: ['bank', 'translation'],
  Visas: ['visa', 'translation'],
  Housing: ['housing', 'translation'],
  Transport: ['motorbikes', 'airport'],
  Lifestyle: ['stories', 'directory'],
  Health: ['healthcare', 'translation'],
}

export const SERVICE_LINKS: Record<string, LinkSet> = {
  'airport-transfer': { guides: ['moving-to-da-nang', 'getting-around-da-nang', 'car-with-driver-da-nang'], pages: ['housing', 'motorbikes', 'visa'] },
  'bank-account': { guides: ['opening-bank-account-da-nang', 'cost-of-living-da-nang', 'visa-options-da-nang'], pages: ['visa', 'translation', 'housing'] },
  'visa-documents': { guides: ['visa-options-da-nang', 'moving-to-da-nang', 'vietnamese-driving-licence-da-nang'], pages: ['translation', 'bank', 'housing'] },
  translation: { guides: ['apartment-for-rent-da-nang', 'vietnamese-driving-licence-da-nang', 'healthcare-da-nang'], pages: ['visa', 'bank', 'housing'] },
}

export const HUB_LINKS = {
  housing: { guides: ['renting-in-da-nang-during-tet', 'best-neighborhoods-da-nang-expats', 'apartment-for-rent-da-nang', 'house-for-rent-da-nang', 'furnished-apartment-da-nang-long-term', 'cost-of-living-da-nang', 'moving-to-da-nang'], pages: ['translation', 'airport', 'stories'] },
  motorbikes: { guides: ['motorbike-rental-da-nang', 'motorbike-rental-deposit-passport-da-nang', 'scooter-rental-da-nang', 'monthly-motorbike-rental-da-nang', 'vietnamese-driving-licence-da-nang', 'getting-around-da-nang', 'day-trips-from-da-nang-by-car'], pages: ['airport', 'housing', 'translation'] },
  rental: { guides: ['best-neighborhoods-da-nang-expats', 'apartment-for-rent-da-nang', 'furnished-apartment-da-nang-long-term'], pages: ['housing', 'translation', 'airport'] },
  motorbike: { guides: ['motorbike-rental-da-nang', 'vietnamese-driving-licence-da-nang', 'monthly-motorbike-rental-da-nang'], pages: ['motorbikes', 'airport', 'housing'] },
  general: { guides: ['moving-to-da-nang', 'living-in-da-nang', 'cost-of-living-da-nang'], pages: ['housing', 'directory', 'stories'] },
} satisfies Record<string, LinkSet>

export const DIRECTORY_LINKS: Record<BusinessCategory, LinkSet> = {
  healthcare: { guides: ['healthcare-da-nang', 'is-da-nang-safe', 'moving-to-da-nang'], pages: ['translation', 'visa', 'faq'] },
  'cafe-coworking': { guides: ['coworking-da-nang', 'digital-nomad-da-nang', 'making-friends-in-da-nang'], pages: ['housing', 'restaurants', 'stories'] },
  fitness: { guides: ['making-friends-in-da-nang', 'da-nang-expat-groups-meetups', 'expat-life-da-nang'], pages: ['healthcare', 'cafes', 'stories'] },
  restaurants: { guides: ['expat-life-da-nang', 'best-neighborhoods-da-nang-expats', 'cost-of-living-da-nang'], pages: ['cafes', 'stories', 'housing'] },
  education: { guides: ['moving-to-da-nang', 'living-in-da-nang', 'house-for-rent-da-nang'], pages: ['visa', 'housing', 'translation'] },
  beauty: { guides: ['living-in-da-nang', 'expat-life-da-nang', 'cost-of-living-da-nang'], pages: ['fitness', 'cafes', 'stories'] },
  pets: { guides: ['moving-to-da-nang', 'house-for-rent-da-nang', 'living-in-da-nang'], pages: ['housing', 'translation', 'stories'] },
  essentials: { guides: ['living-in-da-nang', 'moving-to-da-nang', 'cost-of-living-da-nang'], pages: ['translation', 'visa', 'stories'] },
}

/** The map's guides for a guide page, then same-category ones, up to `n`. */
export function guidesRelatedTo(meta: Pick<GuideMeta, 'slug' | 'category'>, live: readonly GuideMeta[], n = 3): GuideMeta[] {
  const mapped = resolveGuides(GUIDE_LINKS[meta.slug]?.guides ?? [], live)
  const chosen = new Set([meta.slug, ...mapped.map((g) => g.slug)])
  const rest = live.filter((g) => !chosen.has(g.slug))
  return [
    ...mapped,
    ...rest.filter((g) => g.category === meta.category),
    ...rest.filter((g) => g.category !== meta.category),
  ].slice(0, n)
}

/** Services, hubs and directory pages that a guide's reader needs next. */
export function pagesRelatedToGuide(meta: { slug: string; category: string }): PageLink[] {
  const keys = GUIDE_LINKS[meta.slug]?.pages ?? CATEGORY_PAGES[meta.category] ?? ['directory', 'stories']
  return resolvePages(keys)
}

export function resolveGuides(slugs: readonly string[], live: readonly GuideMeta[]): GuideMeta[] {
  return slugs.map((s) => live.find((g) => g.slug === s)).filter((g): g is GuideMeta => !!g)
}

export function resolvePages(keys: readonly PageKey[]): PageLink[] {
  return keys.map((k) => PAGES[k])
}
