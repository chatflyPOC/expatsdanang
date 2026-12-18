'use client'
import { MOTORBIKE_TYPES, DISTRICTS, type MotorbikeType } from '@/types/motorbike'
import {
  FilterPanel,
  FilterGroup,
  FilterChips,
  FilterChip,
  FilterCheckboxes,
  type FilterPanelVariant,
} from '@/components/filters/FilterPanel'

export interface MotorbikeFilterState {
  types: MotorbikeType[]
  district: string
  maxPrice: number | null
  helmet: boolean
  insurance: boolean
  delivery: boolean
}

export const DEFAULT_MOTORBIKE_FILTERS: MotorbikeFilterState = {
  types: [],
  district: '',
  maxPrice: null,
  helmet: false,
  insurance: false,
  delivery: false,
}

const PRICE_PRESETS = [
  { label: 'Under $7', max: 7 },
  { label: 'Under $10', max: 10 },
  { label: 'Under $15', max: 15 },
]

export function countMotorbikeFilters(f: MotorbikeFilterState): number {
  return f.types.length + (f.district ? 1 : 0) + (f.maxPrice ? 1 : 0) +
    [f.helmet, f.insurance, f.delivery].filter(Boolean).length
}

interface Props {
  filters: MotorbikeFilterState
  onChange: (f: MotorbikeFilterState) => void
  variant?: FilterPanelVariant
  /** Drawer only: shows a close button in the header. */
  onClose?: () => void
}

export function MotorbikeFilters({ filters, onChange, variant = 'sidebar', onClose }: Props) {
  const set = <K extends keyof MotorbikeFilterState>(key: K, value: MotorbikeFilterState[K]) =>
    onChange({ ...filters, [key]: value })

  const toggleType = (t: MotorbikeType) =>
    set('types', filters.types.includes(t) ? filters.types.filter(x => x !== t) : [...filters.types, t])

  return (
    <FilterPanel
      variant={variant}
      activeCount={countMotorbikeFilters(filters)}
      onClear={() => onChange(DEFAULT_MOTORBIKE_FILTERS)}
      onClose={onClose}
    >
      <FilterGroup title="Type">
        <FilterChips>
          {MOTORBIKE_TYPES.map(t => (
            <FilterChip
              key={t.value}
              active={filters.types.includes(t.value)}
              onClick={() => toggleType(t.value)}
            >
              {t.label}
            </FilterChip>
          ))}
        </FilterChips>
      </FilterGroup>

      <FilterGroup title="Pickup area">
        <FilterChips>
          {DISTRICTS.map(d => (
            <FilterChip
              key={d.value}
              active={filters.district === d.value}
              onClick={() => set('district', filters.district === d.value ? '' : d.value)}
            >
              {d.label}
            </FilterChip>
          ))}
        </FilterChips>
      </FilterGroup>

      <FilterGroup title="Max price / day">
        <FilterChips>
          {PRICE_PRESETS.map(p => (
            <FilterChip
              key={p.max}
              active={filters.maxPrice === p.max}
              onClick={() => set('maxPrice', filters.maxPrice === p.max ? null : p.max)}
            >
              {p.label}
            </FilterChip>
          ))}
        </FilterChips>
      </FilterGroup>

      <FilterGroup title="Must-haves">
        <FilterCheckboxes
          options={([
            ['helmet', 'Helmet included'],
            ['insurance', 'Insurance included'],
            ['delivery', 'Delivery available'],
          ] as const).map(([key, label]) => ({
            key,
            label,
            checked: filters[key],
            onChange: (checked: boolean) => set(key, checked),
          }))}
        />
      </FilterGroup>
    </FilterPanel>
  )
}
