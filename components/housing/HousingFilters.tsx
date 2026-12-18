'use client'
import { DISTRICTS, HOUSING_TYPES, type HousingFilters } from '@/types/housing'
import { ArrowRightIcon } from '@/components/icons'
import { ButtonLink } from '@/components/ui/Button'
import {
  FilterPanel,
  FilterGroup,
  FilterChips,
  FilterChip,
  FilterCheckboxes,
  type FilterPanelVariant,
} from '@/components/filters/FilterPanel'

const PRICE_PRESETS = [
  { label: 'Under $300', min: 0, max: 300 },
  { label: '$300–500', min: 300, max: 500 },
  { label: '$500–800', min: 500, max: 800 },
  { label: '$800+', min: 800, max: 9999 },
]

const DURATION_OPTIONS = [
  { value: '1m', label: '1 month+' },
  { value: '3m', label: '3 months+' },
  { value: '6m', label: '6 months+' },
  { value: '1y', label: '1 year+' },
]

interface Props {
  filters: HousingFilters
  onChange: (f: HousingFilters) => void
  variant?: FilterPanelVariant
  /** Drawer only: shows a close button in the header. */
  onClose?: () => void
}

export function HousingFilters({ filters, onChange, variant = 'sidebar', onClose }: Props) {
  const set = <K extends keyof HousingFilters>(key: K, value: HousingFilters[K]) =>
    onChange({ ...filters, [key]: value })

  const toggleArr = (key: 'districts' | 'types', val: string) => {
    const arr = filters[key] as string[]
    set(key, arr.includes(val) ? arr.filter(v => v !== val) : [...arr, val])
  }

  const activePricePreset = PRICE_PRESETS.find(
    p => p.min === filters.priceMin && p.max === filters.priceMax
  )

  const selectPreset = (p: typeof PRICE_PRESETS[number]) => {
    if (activePricePreset?.label === p.label) {
      onChange({ ...filters, priceMin: 0, priceMax: 9999 })
    } else {
      onChange({ ...filters, priceMin: p.min, priceMax: p.max })
    }
  }

  const activeCount = [
    filters.districts.length > 0,
    filters.priceMin > 0 || filters.priceMax < 9999,
    filters.types.length > 0,
    filters.minBedrooms !== null,
    filters.minDuration !== null,
    filters.petsAllowed,
    filters.hasPool,
    filters.hasSeaview,
    filters.fullyFurnished,
  ].filter(Boolean).length

  const reset = () => onChange({
    districts: [], priceMin: 0, priceMax: 9999,
    types: [], minBedrooms: null, minDuration: null,
    petsAllowed: false, hasPool: false, hasSeaview: false, fullyFurnished: false,
  })

  return (
    <FilterPanel
      variant={variant}
      activeCount={activeCount}
      onClear={reset}
      onClose={onClose}
      footer={
        <div className="bg-[#E1F5EE] rounded-xl p-4">
          <p className="text-sm font-semibold text-[#085041] mb-1">Don&apos;t see what you need?</p>
          <p className="text-xs text-[#0F6E56] leading-relaxed mb-3">
            Tell us your requirements and we&apos;ll search for you.
          </p>
          <ButtonLink href="#custom-search" size="sm" block>
            Send your wishlist <ArrowRightIcon />
          </ButtonLink>
        </div>
      }
    >
      <FilterGroup title="Area">
        <FilterChips>
          {DISTRICTS.map(d => (
            <FilterChip
              key={d.value}
              active={filters.districts.includes(d.value)}
              onClick={() => toggleArr('districts', d.value)}
            >
              {d.label}
            </FilterChip>
          ))}
        </FilterChips>
      </FilterGroup>

      <FilterGroup title="Budget / month">
        <FilterChips>
          {PRICE_PRESETS.map(p => (
            <FilterChip
              key={p.label}
              active={activePricePreset?.label === p.label}
              onClick={() => selectPreset(p)}
            >
              {p.label}
            </FilterChip>
          ))}
        </FilterChips>
      </FilterGroup>

      <FilterGroup title="Property type">
        <FilterChips>
          {HOUSING_TYPES.map(t => (
            <FilterChip
              key={t.value}
              active={filters.types.includes(t.value)}
              onClick={() => toggleArr('types', t.value)}
            >
              {t.label}
            </FilterChip>
          ))}
        </FilterChips>
      </FilterGroup>

      <FilterGroup title="Min. bedrooms">
        <FilterChips>
          {[1, 2, 3].map(n => (
            <FilterChip
              key={n}
              active={filters.minBedrooms === n}
              onClick={() => set('minBedrooms', filters.minBedrooms === n ? null : n)}
            >
              {n}+
            </FilterChip>
          ))}
        </FilterChips>
      </FilterGroup>

      <FilterGroup title="Must-haves">
        <FilterCheckboxes
          options={([
            ['petsAllowed', 'Pets allowed'],
            ['hasPool', 'Swimming pool'],
            ['hasSeaview', 'Sea view'],
            ['fullyFurnished', 'Fully furnished'],
          ] as const).map(([key, label]) => ({
            key,
            label,
            checked: filters[key],
            onChange: (checked: boolean) => set(key, checked),
          }))}
        />
      </FilterGroup>

      <FilterGroup title="Rental duration">
        <FilterChips>
          {DURATION_OPTIONS.map(d => (
            <FilterChip
              key={d.value}
              active={filters.minDuration === d.value}
              onClick={() => set('minDuration', filters.minDuration === d.value ? null : d.value)}
            >
              {d.label}
            </FilterChip>
          ))}
        </FilterChips>
      </FilterGroup>
    </FilterPanel>
  )
}
