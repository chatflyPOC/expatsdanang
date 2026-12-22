import type { MotorbikeListing } from '@/types/motorbike'
import type { Business } from '@/types/directory'

/**
 * Which pages are worth a place in Google's index.
 *
 * A thin page stays online and linked for visitors, but is `noindex, follow` and
 * left out of the sitemap. The page and app/sitemap.ts both ask here, so we never
 * submit a URL that we also ask Google to ignore. Fill in the missing facts in
 * the admin and the page becomes indexable; the one hand-kept list is
 * MOTORBIKES_WITH_SEARCH_DEMAND.
 */

/** Spread into a page's metadata when it should stay out of the index. */
export const NOINDEX = { robots: { index: false, follow: true } } as const

/** A category page with fewer places than this says less than its own listings do. */
export const MIN_CATEGORY_LISTINGS = 3

export function isCategoryIndexable(count: number | undefined): boolean {
  return (count ?? 0) >= MIN_CATEGORY_LISTINGS
}

export type MotorbikeIndexFields = Pick<MotorbikeListing, 'id' | 'engine_cc' | 'year_made' | 'color'>

/**
 * Bikes people already find on Google by model name, whatever their spec sheet
 * says. From Search Console, 24 Nov to 19 Dec 2026: the XMAX had 209 impressions
 * at position 5.9, and each of the others had clicks. An entry can go once the
 * bike has its specs, or once it stops being searched for.
 */
const MOTORBIKES_WITH_SEARCH_DEMAND: ReadonlySet<string> = new Set([
  'c970e1fc-35f1-4c1c-98a5-2f45942299a8', // Yamaha XMAX 300
  '864c3c2e-8a0b-4213-ae57-4dd56278af0a', // Kawasaki Z300
  '1bd4de10-f126-4ebe-af56-48ce61f65dcb', // Yamaha MT-03
  '7e4c0d61-47a3-4c3b-8925-d5c628575f36', // Honda CB150X
  'c90ae163-aebe-48d8-a4af-567c949488e0', // KTM Duke 390
])

/**
 * Bike pages share about three quarters of their text; what sets one apart is the
 * spec sheet. Without at least two of these facts it is the same page as the next
 * bike, and /motorbike-rental (which lists them all) is the better result.
 */
export function isMotorbikeIndexable(bike: MotorbikeIndexFields): boolean {
  if (MOTORBIKES_WITH_SEARCH_DEMAND.has(bike.id)) return true
  return [bike.engine_cc, bike.year_made, bike.color].filter(Boolean).length >= 2
}

export type BusinessIndexFields = Pick<
  Business,
  'short_description' | 'description' | 'amenities' | 'english_level' | 'verified'
>

/** A business page needs a fact a map listing lacks, or a real description. */
export function isBusinessIndexable(business: BusinessIndexFields): boolean {
  if (business.verified || business.english_level || business.amenities?.length) return true
  const text = `${business.short_description ?? ''} ${business.description ?? ''}`.trim()
  return text.length >= 170
}
