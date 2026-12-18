'use client'
import { useState, useEffect, useCallback, useRef } from 'react'
import { MotorbikeListing } from '@/types/motorbike'
import { MOCK_MOTORBIKE } from '@/lib/motorbike-mock'
import { MotorbikeCard, MotorbikeCardSkeleton } from './MotorbikeCard'
import {
  MotorbikeFilters,
  DEFAULT_MOTORBIKE_FILTERS,
  countMotorbikeFilters,
  type MotorbikeFilterState,
} from './MotorbikeFilters'
import { FilterDrawer } from '@/components/filters/FilterPanel'
import { FiltersIcon } from '@/components/icons'

export function MotorbikeBrowser({
  initialListings = [],
}: {
  initialListings?: MotorbikeListing[]
}) {
  const [listings, setListings] = useState<MotorbikeListing[]>(initialListings)
  const [loading, setLoading] = useState(initialListings.length === 0)
  /** Skips the mount-time refetch when the server already supplied the default set. */
  const skipInitialFetch = useRef(initialListings.length > 0)
  const [sort, setSort] = useState('newest')
  const [filters, setFilters] = useState<MotorbikeFilterState>(DEFAULT_MOTORBIKE_FILTERS)
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const closeMobileFilters = useCallback(() => setMobileFiltersOpen(false), [])

  const fetchListings = useCallback(async () => {
    setLoading(true)
    const { types, district, maxPrice, helmet, insurance, delivery } = filters
    const qs = new URLSearchParams({ sort })
    if (types.length === 1) qs.set('type', types[0])
    if (district) qs.set('district', district)
    if (maxPrice) qs.set('maxPricePerDay', String(maxPrice))
    if (helmet) qs.set('helmetIncluded', 'true')
    if (insurance) qs.set('insuranceIncluded', 'true')
    if (delivery) qs.set('deliveryAvailable', 'true')

    try {
      const res = await fetch(`/api/motorbike/listings?${qs}`)
      const data = await res.json()
      let result: MotorbikeListing[] = Array.isArray(data.listings) ? data.listings : []
      // The API takes one type; narrow client-side when several are picked
      if (types.length > 1) result = result.filter(l => types.includes(l.type))
      setListings(result)
    } catch {
      setListings([])
    } finally {
      setLoading(false)
    }
  }, [sort, filters])

  useEffect(() => {
    if (skipInitialFetch.current) {
      skipInitialFetch.current = false
      return
    }
    fetchListings()
  }, [fetchListings])

  const activeFilterCount = countMotorbikeFilters(filters)
  const isMock = listings.length === 0 && !loading
  const displayListings = isMock ? [MOCK_MOTORBIKE] : listings
  const countLabel = `${listings.length} bike${listings.length !== 1 ? 's' : ''}`

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
      {/* Toolbar */}
      <div className="flex items-center gap-3 py-4 border-b border-[#E5E7EB] mb-6 flex-wrap">
        <p className="text-sm text-gray-500 flex-1">{loading ? 'Loading…' : countLabel}</p>

        <select
          value={sort}
          onChange={e => setSort(e.target.value)}
          aria-label="Sort bikes"
          className="text-xs border border-[#E5E7EB] rounded-full px-3 py-1.5 text-gray-600 bg-white outline-none"
        >
          <option value="newest">Newest first</option>
          <option value="price_asc">Price: low → high</option>
          <option value="price_desc">Price: high → low</option>
        </select>

        {/* Mobile filter toggle */}
        <button
          onClick={() => setMobileFiltersOpen(true)}
          className="lg:hidden flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-full border border-[#E5E7EB] text-gray-600 hover:bg-gray-50"
        >
          <FiltersIcon size={13} /> Filters
          {activeFilterCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-4 h-4 px-1 rounded-full bg-[#1D9E75] text-white text-[10px] font-semibold tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[272px_1fr] lg:gap-8">
        {/* Desktop sidebar — left column */}
        <div className="hidden lg:block">
          <MotorbikeFilters filters={filters} onChange={setFilters} />
        </div>

        {/* Listings grid */}
        <div className="min-w-0">
          {isMock && (
            <div className="mb-4 text-xs text-center text-amber-600 bg-amber-50 border border-amber-200 rounded-full py-1.5 px-4 inline-flex">
              {activeFilterCount > 0
                ? 'No bikes match these filters yet — here is a sample'
                : 'Sample listing — real bikes coming soon'}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
            {loading
              ? [...Array(6)].map((_, i) => <MotorbikeCardSkeleton key={i} />)
              : displayListings.map(l => <MotorbikeCard key={l.id} listing={l} isMock={isMock} />)}
          </div>
        </div>
      </div>

      {/* Mobile filter drawer */}
      <FilterDrawer
        open={mobileFiltersOpen}
        onClose={closeMobileFilters}
        loading={loading}
        resultLabel={`Show ${countLabel}`}
      >
        <MotorbikeFilters
          variant="drawer"
          filters={filters}
          onChange={setFilters}
          onClose={closeMobileFilters}
        />
      </FilterDrawer>
    </div>
  )
}
