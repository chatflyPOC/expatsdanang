import Link from 'next/link'
import Image from 'next/image'
import { ArrowRightIcon, PhotoIcon, StarIcon, VerifiedIcon } from '@/components/icons'
import { ButtonLink } from '@/components/ui/Button'
import { WishlistButton } from '@/components/housing/WishlistButton'
import { typeLabel, durationLabel } from '@/types/housing'
import type { HousingListingPublic } from '@/types/housing'

/**
 * Four-up in a 1200px container (cards top out near 280px); on phones a swipe
 * row of 78%-wide cards, so the next one peeks in from the edge.
 */
const CARD_IMAGE_SIZES = '(max-width: 640px) 78vw, (max-width: 1024px) 50vw, 300px'

/** Quick filters: each opens the housing hub with that filter applied. */
const QUICK_FILTERS = [
  { label: 'All', href: '/housing' },
  { label: 'Studio', href: '/housing?type=studio' },
  { label: '1 bedroom', href: '/housing?type=1br' },
  { label: '2+ bedrooms', href: '/housing?min_bedrooms=2' },
  { label: 'Pool', href: '/housing?has_pool=true' },
  { label: 'Sea view', href: '/housing?has_seaview=true' },
  { label: 'Under $1,000', href: '/housing?price_max=1000' },
]

/**
 * Live housing inventory on the homepage: real listings answer "what have you
 * got?" and give every visitor a direct route into the housing hub. Four is one
 * full row on desktop; everything else is one click away behind "View all".
 */
export function FeaturedListings({ listings }: { listings: HousingListingPublic[] }) {
  // Nothing to show (empty database, or Supabase unreachable at build time) —
  // render nothing rather than an empty header.
  if (listings.length === 0) return null

  return (
    <section className="bg-white border-y border-[#ECE9E1] py-16 sm:py-20 px-4 sm:px-6 lg:px-8">
      <div className="max-w-[1200px] mx-auto flex flex-col gap-6">
        <div className="flex items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <h2 className="font-display text-[28px] sm:text-[38px] lg:text-[42px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0E1E2B]">
              Places to live, already checked
            </h2>
            <p className="text-[15px] text-[#5B6B76]">
              Deposit and minimum stay shown on every price. No agent fee for you.
            </p>
          </div>
          <ButtonLink href="/housing" variant="ghost" size="sm" className="-mr-3.5">
            <span className="hidden sm:inline">View all housing</span>
            <span className="sm:hidden">See all</span>
            <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
          </ButtonLink>
        </div>

        {/* Filter chips stay pills on purpose: chips are pills, buttons are not */}
        <nav aria-label="Quick housing filters" className="-mx-4 px-4 sm:mx-0 sm:px-0 flex gap-2 overflow-x-auto no-scrollbar">
          {QUICK_FILTERS.map((f, i) => (
            <Link
              key={f.href}
              href={f.href}
              className={`shrink-0 inline-flex items-center h-10 px-4 rounded-full text-sm transition-[color,background-color,border-color,transform] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C] ${
                i === 0
                  ? 'bg-[#0E1E2B] text-white font-bold'
                  : 'border border-[#E2DED4] bg-white text-[#0E1E2B] font-semibold hover:border-[#0E1E2B]/40'
              }`}
            >
              {f.label}
            </Link>
          ))}
        </nav>

        <ul className="-mx-4 px-4 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-x-5 sm:gap-y-8 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-px-4 no-scrollbar">
          {listings.map((listing) => (
            <li key={listing.id} className="w-[78%] shrink-0 snap-start sm:w-auto">
              <HomeListingCard listing={listing} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

function HomeListingCard({ listing }: { listing: HousingListingPublic }) {
  const cover = listing.images?.[listing.cover_image_index ?? 0] ?? listing.images?.[0]
  const meta = [
    typeLabel(listing.type),
    listing.district_label,
    listing.area_sqm ? `${listing.area_sqm}m²` : null,
  ].filter(Boolean).join(' · ')

  return (
    <div className="group relative flex flex-col gap-3">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[14px] bg-[#E3DED3]">
        {cover ? (
          <Image
            src={cover}
            alt=""
            fill
            sizes={CARD_IMAGE_SIZES}
            className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-[#9A9282]">
            <PhotoIcon size={32} strokeWidth={1.5} />
          </span>
        )}
        {/* Square-cornered tags: they label the photo, they are not buttons */}
        {listing.featured ? (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-[#F5A623] px-2 py-1 text-xs font-bold text-[#3D2600]">
            <StarIcon size={13} filled /> Featured
          </span>
        ) : (
          <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-md bg-white px-2 py-1 text-xs font-bold text-[#0F6E56]">
            <VerifiedIcon size={14} /> Checked
          </span>
        )}
      </div>
      {/* Above the card-wide link, so saving doesn't open the listing */}
      <div className="absolute right-2 top-2 z-20">
        <WishlistButton listingId={listing.id} />
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-[13px] font-medium text-[#5B6B76]">{meta}</span>
        <h3 className="text-[15px] font-bold leading-snug text-[#0E1E2B] line-clamp-2">
          <Link href={`/rentals/${listing.id}`} className="after:absolute after:inset-0 after:z-10 after:rounded-[14px] focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-offset-4 focus-visible:after:outline-[#0A3A5C]">
            {listing.title_en}
          </Link>
        </h3>
        <div className="flex items-baseline justify-between gap-2 pt-0.5">
          <span className="font-display text-[22px] font-extrabold tabular-nums tracking-[-0.01em] text-[#0E1E2B]">
            ${listing.price_usd.toLocaleString()}
            <span className="text-sm font-medium text-[#5B6B76]">/mo</span>
          </span>
          {listing.min_duration && (
            <span className="text-[13px] text-[#5B6B76]">{durationLabel(listing.min_duration)} min</span>
          )}
        </div>
      </div>
    </div>
  )
}
