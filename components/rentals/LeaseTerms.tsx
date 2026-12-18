import { HousingListingPublic } from '@/types/housing'
import { CalendarIcon, ContractIcon, KeyIcon, LightbulbIcon, PassportIcon, PawIcon, type IconComponent } from '@/components/icons'
import { clsx } from 'clsx'

const DURATION_LABEL: Record<string, string> = {
  '1m': '1 month',
  '3m': '3 months',
  '6m': '6 months',
  '1y': '1 year',
}

interface TermProps {
  icon: IconComponent
  label: string
  value: string
  /** A term in the tenant's favour: shown in teal. */
  good?: boolean
}

/* Rows in a list rather than a grid of identical tiles with a big emoji each:
   the terms are something you scan down, label then answer. */
function Term({ icon: Icon, label, value, good }: TermProps) {
  return (
    <div className="flex items-center gap-3 py-3">
      <Icon size={20} className={good ? 'text-[#0F6E56]' : 'text-[#8A969E]'} />
      <dt className="flex-1 text-[15px] text-[#5B6B76]">{label}</dt>
      <dd className={clsx('text-[15px] font-bold', good ? 'text-[#0B5C48]' : 'text-[#0E1E2B]')}>{value}</dd>
    </div>
  )
}

export function LeaseTerms({ listing }: { listing: HousingListingPublic }) {
  const dur = listing.min_duration ? DURATION_LABEL[listing.min_duration] : null

  return (
    <div className="space-y-4">
      <dl className="divide-y divide-[#ECE8DF] border-y border-[#ECE8DF]">
        <Term icon={CalendarIcon} label="Minimum stay" value={dur ?? 'Flexible'} />
        <Term
          icon={PawIcon}
          label="Pets"
          value={listing.pets_allowed ? 'Allowed' : 'Not allowed'}
          good={listing.pets_allowed}
        />
        <Term
          icon={ContractIcon}
          label="English contract"
          value={listing.english_contract ? 'Available' : 'Vietnamese only'}
          good={listing.english_contract}
        />
        <Term
          icon={PassportIcon}
          label="Temporary residence"
          value={listing.temp_residence_support ? 'Landlord registers you' : 'Ask the landlord'}
          good={listing.temp_residence_support}
        />
        {listing.available_date && (
          <Term
            icon={KeyIcon}
            label="Available from"
            value={new Date(listing.available_date).toLocaleDateString('en-US', {
              day: 'numeric', month: 'short', year: 'numeric',
            })}
          />
        )}
      </dl>

      {(listing.temp_residence_support || listing.english_contract) && (
        <p className="flex gap-2.5 rounded-lg bg-[#FFF6E5] px-3.5 py-3 text-sm leading-relaxed text-[#5A3D00]">
          <LightbulbIcon size={18} className="mt-0.5 flex-none text-[#B7791F]" />
          <span>
            Registering temporary residence lets you stay long-term legally, and many services in Vietnam ask for it.
            {listing.english_contract && ' This landlord also offers an English contract, so you can read your rights before you sign.'}
          </span>
        </p>
      )}
    </div>
  )
}
