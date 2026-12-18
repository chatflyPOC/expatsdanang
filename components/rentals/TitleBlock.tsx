import { HousingListingPublic } from '@/types/housing'
import { WishlistButton } from '@/components/housing/WishlistButton'
import { ShareButton } from '@/components/housing/ShareButton'
import { BathIcon, BedIcon, PinIcon, RulerIcon, StarIcon, WavesIcon } from '@/components/icons'

interface Props {
  listing: HousingListingPublic
  isNew: boolean
  isPending: boolean
}

export function TitleBlock({ listing, isNew, isPending }: Props) {
  return (
    <div>
      {/* Badges row */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        {listing.featured && (
          <span className="inline-flex items-center gap-1 rounded-md bg-[#F5A623] px-2 py-1 text-xs font-bold text-[#3D2600]">
            <StarIcon size={13} filled /> Featured
          </span>
        )}
        {isPending && (
          <span className="inline-flex items-center gap-1.5 rounded-md bg-[#FFF1D6] px-2 py-1 text-xs font-bold text-[#7A4E00]">
            <span className="size-1.5 rounded-full bg-[#E8961A]" aria-hidden="true" /> Being viewed
          </span>
        )}
        {isNew && !isPending && (
          <span className="inline-flex items-center rounded-md bg-[#0A3A5C] px-2 py-1 text-xs font-bold text-white">
            New this week
          </span>
        )}
        <div className="ml-auto flex gap-1.5">
          <WishlistButton listingId={listing.id} />
          <ShareButton title={listing.title_en} />
        </div>
      </div>

      {/* Title */}
      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 leading-snug mb-4">
        {listing.title_en}
      </h1>

      {/* Stats row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm text-gray-600 mb-4">
        <span className="flex items-center gap-1.5">
          <PinIcon size={14} className="text-[#1D9E75]" />
          {listing.district_label}{listing.floor_number ? `, Floor ${listing.floor_number}` : ''}
        </span>
        {listing.bedrooms !== null && (
          <span className="flex items-center gap-1.5">
            <BedIcon size={14} className="text-[#1D9E75]" />
            {listing.bedrooms === 0 ? 'Studio' : `${listing.bedrooms} bedroom${listing.bedrooms !== 1 ? 's' : ''}`}
          </span>
        )}
        {listing.bathrooms !== null && (
          <span className="flex items-center gap-1.5">
            <BathIcon size={14} className="text-[#1D9E75]" />
            {listing.bathrooms} bathroom{listing.bathrooms !== 1 ? 's' : ''}
          </span>
        )}
        {listing.area_sqm && (
          <span className="flex items-center gap-1.5">
            <RulerIcon size={14} className="text-[#1D9E75]" />
            {listing.area_sqm} m²
          </span>
        )}
        {listing.distance_to_beach_m !== null && (
          <span className="flex items-center gap-1.5 text-[#0F6E56] font-medium">
            <WavesIcon size={14} />
            {listing.distance_to_beach_m < 1000
              ? `${listing.distance_to_beach_m}m to beach`
              : `${(listing.distance_to_beach_m / 1000).toFixed(1)}km to beach`}
          </span>
        )}
      </div>
    </div>
  )
}
