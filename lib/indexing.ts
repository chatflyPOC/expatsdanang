import type { MotorbikeListing } from '@/types/motorbike'
import type { Business } from '@/types/directory'

/**
 * Which pages are worth a place in Google's index.
 *
 * A thin page stays online and linked for visitors, but is `noindex, follow` and
 * left out of the sitemap. The page and app/sitemap.ts both ask here, so we never
 * submit a URL that we also ask Google to ignore. Nothing is switched by hand:
 * fill in the missing facts in the admin and the page becomes indexable.
 */

/** Spread into a page's metadata when it should stay out of the index. */
export const NOINDEX = { robots: { index: false, follow: true } } as const

/** A category page with fewer places than this says less than its own listings do. */
export const MIN_CATEGORY_LISTINGS = 3

export function isCategoryIndexable(count: number | undefined): boolean {
  return (count ?? 0) >= MIN_CATEGORY_LISTINGS
}

export type MotorbikeIndexFields = Pick<MotorbikeListing, 'engine_cc' | 'year_made' | 'color'>

/**
 * Bike pages share about three quarters of their text; what sets one apart is the
 * spec sheet. Without at least two of these facts it is the same page as the next
 * bike, and /motorbike-rental (which lists them all) is the better result.
 */
export function isMotorbikeIndexable(bike: MotorbikeIndexFields): boolean {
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
