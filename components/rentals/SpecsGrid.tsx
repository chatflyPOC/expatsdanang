import { HousingListingPublic, typeLabel } from '@/types/housing'
import { BathIcon, BedIcon, BuildingIcon, CompassIcon, FloorsIcon, RulerIcon, SofaIcon } from '@/components/icons'

const VIEW_LABEL: Record<string, string> = {
  sea: 'Sea',
  river: 'River',
  city: 'City',
  garden: 'Garden',
}

const FURNISHING_LABEL: Record<string, string> = {
  full: 'Fully furnished',
  partial: 'Partially furnished',
  unfurnished: 'Unfurnished',
}

interface Props { listing: HousingListingPublic }

export function SpecsGrid({ listing }: Props) {
  const items = [
    {
      icon: <BuildingIcon size={18} className="text-[#1D9E75]" />,
      label: 'Property type',
      value: typeLabel(listing.type),
    },
    ...(listing.area_sqm ? [{
      icon: <RulerIcon size={18} className="text-[#1D9E75]" />,
      label: 'Area',
      value: `${listing.area_sqm} m²`,
    }] : []),
    ...(listing.bedrooms !== null ? [{
      icon: <BedIcon size={18} className="text-[#1D9E75]" />,
      label: 'Bedrooms',
      value: listing.bedrooms === 0 ? 'Studio' : `${listing.bedrooms} bedroom${listing.bedrooms !== 1 ? 's' : ''}`,
    }] : []),
    ...(listing.bathrooms !== null ? [{
      icon: <BathIcon size={18} className="text-[#1D9E75]" />,
      label: 'Bathrooms',
      value: `${listing.bathrooms} bathroom${listing.bathrooms !== 1 ? 's' : ''}`,
    }] : []),
    ...(listing.floor_number ? [{
      icon: <FloorsIcon size={18} className="text-[#1D9E75]" />,
      label: 'Floor',
      value: `Floor ${listing.floor_number}`,
    }] : []),
    ...(listing.furnishing ? [{
      icon: <SofaIcon size={18} className="text-[#1D9E75]" />,
      label: 'Furnishing',
      value: FURNISHING_LABEL[listing.furnishing] ?? listing.furnishing,
    }] : []),
    ...(listing.views?.length ? [{
      icon: <CompassIcon size={18} className="text-[#1D9E75]" />,
      label: 'Views',
      value: listing.views.map(v => VIEW_LABEL[v] ?? v).join(' · '),
    }] : []),
  ]

  /* Facts on hairlines, not a wall of identical tinted tiles. */
  return (
    <dl className="grid grid-cols-2 gap-x-6 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
      {items.map(item => (
        <div key={item.label} className="flex items-start gap-2.5 border-t border-[#ECE8DF] py-3 [&_svg]:mt-0.5 [&_svg]:flex-none [&_svg]:text-[#0F6E56]">
          {item.icon}
          <div>
            <dt className="text-xs text-[#5B6B76]">{item.label}</dt>
            <dd className="mt-0.5 text-[15px] font-bold text-[#0E1E2B]">{item.value}</dd>
          </div>
        </div>
      ))}
    </dl>
  )
}
