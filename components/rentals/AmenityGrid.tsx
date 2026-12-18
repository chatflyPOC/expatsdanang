import { HousingListingPublic } from '@/types/housing'
import { CheckIcon } from '@/components/icons'
import { clsx } from 'clsx'

interface AmenityItem {
  label: string
  present: boolean
}

/* A plain checklist. Each row used to lead with an emoji, which made two
   columns of decoration the eye had to read past to reach the word. The tick
   column now carries the meaning and the absent ones fade back. */
function AmenityRow({ item }: { item: AmenityItem }) {
  return (
    <li className={clsx('flex items-center gap-3 py-2.5 text-[15px]', item.present ? 'text-[#0E1E2B]' : 'text-[#9AA5AD]')}>
      <span
        className={clsx(
          'flex size-5 flex-none items-center justify-center rounded-[5px]',
          item.present ? 'bg-[#0F6E56] text-white' : 'border border-[#D8D3C7]'
        )}
      >
        {item.present && <CheckIcon size={14} strokeWidth={2.5} />}
      </span>
      <span className={item.present ? '' : 'line-through decoration-[#D8D3C7]'}>{item.label}</span>
      <span className="sr-only">{item.present ? '(included)' : '(not included)'}</span>
    </li>
  )
}

export function AmenityGrid({ listing }: { listing: HousingListingPublic }) {
  const inUnit: AmenityItem[] = [
    { label: 'Air conditioning', present: listing.has_ac },
    { label: 'Washing machine', present: listing.has_washer },
    { label: 'Water heater', present: listing.has_water_heater },
    { label: listing.kitchen_type ? `Kitchen (${listing.kitchen_type})` : 'Kitchen', present: !!listing.kitchen_type },
    { label: 'Refrigerator', present: listing.has_fridge },
    { label: 'Microwave', present: listing.has_microwave },
    { label: 'TV', present: listing.has_tv },
    { label: 'Work desk', present: listing.has_desk },
    { label: 'Balcony', present: listing.has_balcony },
  ]

  const building: AmenityItem[] = [
    { label: 'Swimming pool', present: listing.has_pool },
    { label: 'Gym', present: listing.has_gym },
    { label: 'Elevator', present: listing.has_elevator },
    { label: '24/7 security', present: listing.has_security },
    { label: 'Motorbike parking', present: listing.has_motorbike_parking },
    { label: 'Car parking', present: listing.has_car_parking },
    { label: 'Reception', present: listing.has_reception },
  ]

  return (
    <div className="grid grid-cols-1 gap-x-10 sm:grid-cols-2">
      <div>
        <h3 className="mb-1 text-sm font-bold text-[#0E1E2B]">In the apartment</h3>
        <ul className="divide-y divide-[#ECE8DF]">
          {inUnit.map(item => <AmenityRow key={item.label} item={item} />)}
        </ul>
      </div>
      <div className="mt-6 sm:mt-0">
        <h3 className="mb-1 text-sm font-bold text-[#0E1E2B]">In the building</h3>
        <ul className="divide-y divide-[#ECE8DF]">
          {building.map(item => <AmenityRow key={item.label} item={item} />)}
        </ul>
      </div>
    </div>
  )
}
