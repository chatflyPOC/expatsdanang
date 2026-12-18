'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { DISTRICTS } from '@/types/housing'
import { ArrowRightIcon, BellIcon, BuildingIcon, PassportIcon, ScooterIcon, SearchIcon } from '@/components/icons'
import { Button, ButtonLink } from '@/components/ui/Button'

/**
 * The search card in the homepage hero. The Housing tab is a real search: its
 * three fields become query parameters the housing hub reads on load (see
 * `filtersFromSearch` in HousingBrowser). The other hubs keep their filters in
 * client state only, so their tabs show the three facts a visitor needs and
 * route into the hub instead of pretending to run a search.
 */
const BUDGETS = [
  { value: '', label: 'Any budget' },
  { value: '0-800', label: 'Under $800' },
  { value: '800-1500', label: '$800 – $1,500' },
  { value: '1500-2500', label: '$1,500 – $2,500' },
  { value: '2500-', label: '$2,500 +' },
]

const ROOMS = [
  { value: '', label: 'Any size' },
  { value: 'type:studio', label: 'Studio' },
  { value: 'type:1br', label: '1 bedroom' },
  { value: 'type:2br', label: '2 bedrooms' },
  { value: 'beds:3', label: '3+ bedrooms' },
  { value: 'type:house', label: 'House' },
]

const TABS = [
  { key: 'housing', label: 'Housing', icon: BuildingIcon },
  {
    key: 'motorbike',
    label: 'Motorbikes',
    icon: ScooterIcon,
    fields: [
      { label: 'Bikes', value: 'Scooters & semi-autos' },
      { label: 'Rental period', value: 'Day, week or month' },
      { label: 'Price', value: 'From $5/day' },
    ],
    cta: { href: '/motorbike-rental', label: 'Browse bikes' },
  },
  {
    key: 'visa',
    label: 'Visa & papers',
    icon: PassportIcon,
    fields: [
      { label: 'We handle', value: 'Extensions, TRC, e-visa' },
      { label: 'Also', value: 'Notarization & translation' },
      { label: 'Price', value: 'From $25' },
    ],
    cta: { href: '/services/visa-documents', label: 'See visa help' },
  },
  {
    key: 'other',
    label: 'Anything else',
    icon: BellIcon,
    fields: [
      { label: 'Tell us', value: 'Airport, bank, anything' },
      { label: 'Reply', value: 'Within 2 hours' },
      { label: 'Handled by', value: 'Locals who live here' },
    ],
    cta: { href: '/get-help', label: 'Tell us what you need' },
  },
] as const

type TabKey = (typeof TABS)[number]['key']

export function buildHousingQuery(area: string, budget: string, rooms: string) {
  const qs = new URLSearchParams()
  if (area) qs.set('district', area)
  if (budget) {
    const [min, max] = budget.split('-')
    if (min && Number(min) > 0) qs.set('price_min', min)
    if (max) qs.set('price_max', max)
  }
  if (rooms.startsWith('type:')) qs.set('type', rooms.slice(5))
  if (rooms.startsWith('beds:')) qs.set('min_bedrooms', rooms.slice(5))
  const s = qs.toString()
  return s ? `/housing?${s}` : '/housing'
}

const fieldClass =
  'flex-1 min-w-0 basis-full sm:basis-0 rounded-xl bg-[#F4F2EC] px-4 py-2.5 flex flex-col gap-0.5 transition-colors hover:bg-[#EFECE4] focus-within:bg-white focus-within:ring-2 focus-within:ring-[#0F6E56]'
const labelClass = 'text-xs font-semibold text-[#5B6B76]'
const selectClass =
  'w-full appearance-none bg-transparent text-[15px] font-bold text-[#0E1E2B] outline-none cursor-pointer truncate'

export function HeroSearchPanel() {
  const router = useRouter()
  const [active, setActive] = useState<TabKey>('housing')
  const [expanded, setExpanded] = useState(false)
  const [area, setArea] = useState('')
  const [budget, setBudget] = useState('')
  const [rooms, setRooms] = useState('')
  const tab = TABS.find((t) => t.key === active) ?? TABS[0]

  return (
    <div className="w-full">
      {/* Phones: one compact field until the visitor asks for the full search */}
      {!expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-expanded={false}
          aria-controls="hero-search"
          className="sm:hidden w-full flex items-center gap-3 rounded-2xl border border-[#E2DED4] bg-white py-2 pl-4 pr-2 text-left shadow-[0_1px_0_rgba(14,30,43,0.04),0_10px_24px_-14px_rgba(14,30,43,0.25)] transition-transform active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C]"
        >
          <span className="flex-1 leading-tight">
            <b className="block text-[15px] text-[#0E1E2B]">What do you need?</b>
            <span className="text-[13px] text-[#5B6B76]">Area · budget · bedrooms</span>
          </span>
          <span className="size-11 rounded-xl bg-[#0F6E56] text-white flex items-center justify-center shadow-[inset_0_-2px_0_rgba(0,0,0,0.2)]">
            <SearchIcon size={20} />
          </span>
        </button>
      )}

      <div
        id="hero-search"
        className={`${expanded ? 'flex' : 'hidden'} sm:flex flex-col rounded-[20px] border border-[#E7E4DC] bg-white p-2 shadow-[0_1px_0_rgba(14,30,43,0.04),0_18px_40px_-24px_rgba(14,30,43,0.35)]`}
      >
        {/* Underlined tabs rather than a row of pills: the selected one is the
            ink one with a teal rule under it, the rest step back. */}
        <div role="tablist" aria-label="What do you need?" className="flex gap-1 px-1.5 overflow-x-auto no-scrollbar border-b border-[#EFECE4] mb-2">
          {TABS.map(({ key, label, icon: Icon }) => {
            const selected = key === active
            return (
              <button
                key={key}
                role="tab"
                type="button"
                aria-selected={selected}
                aria-controls="hero-panel"
                onClick={() => setActive(key)}
                className={`relative shrink-0 inline-flex items-center gap-1.5 h-11 px-2.5 text-sm transition-colors rounded-t-lg focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C] after:absolute after:inset-x-2 after:-bottom-px after:h-[2px] after:rounded-full after:transition-colors ${
                  selected
                    ? 'text-[#0E1E2B] font-bold after:bg-[#0F6E56]'
                    : 'text-[#5B6B76] font-semibold hover:text-[#0E1E2B] after:bg-transparent'
                }`}
              >
                <Icon size={17} className={selected ? 'text-[#0F6E56]' : undefined} />
                {label}
              </button>
            )
          })}
        </div>

        <div id="hero-panel" role="tabpanel">
          {tab.key === 'housing' ? (
            <form
              action="/housing"
              onSubmit={(e) => {
                e.preventDefault()
                router.push(buildHousingQuery(area, budget, rooms))
              }}
              className="flex flex-wrap gap-1.5"
            >
              <label className={fieldClass}>
                <span className={labelClass}>Area</span>
                <select name="district" value={area} onChange={(e) => setArea(e.target.value)} className={selectClass}>
                  <option value="">Anywhere</option>
                  {DISTRICTS.map((d) => (
                    <option key={d.value} value={d.value}>{d.label}</option>
                  ))}
                </select>
              </label>
              <label className={fieldClass}>
                <span className={labelClass}>Budget</span>
                <select value={budget} onChange={(e) => setBudget(e.target.value)} className={selectClass}>
                  {BUDGETS.map((b) => (
                    <option key={b.value} value={b.value}>{b.label}</option>
                  ))}
                </select>
              </label>
              <label className={fieldClass}>
                <span className={labelClass}>Bedrooms</span>
                <select value={rooms} onChange={(e) => setRooms(e.target.value)} className={selectClass}>
                  {ROOMS.map((r) => (
                    <option key={r.value} value={r.value}>{r.label}</option>
                  ))}
                </select>
              </label>
              <Button type="submit" size="lg" className="basis-full sm:basis-auto h-auto! min-h-14 rounded-xl!">
                <SearchIcon /> Find housing
              </Button>
            </form>
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {tab.fields.map((f) => (
                <div key={f.label} className={`${fieldClass} hover:bg-[#F4F2EC]`}>
                  <span className={labelClass}>{f.label}</span>
                  <span className="text-[15px] font-bold text-[#0E1E2B] truncate">{f.value}</span>
                </div>
              ))}
              <ButtonLink href={tab.cta.href} size="lg" className="basis-full sm:basis-auto h-auto! min-h-14 rounded-xl!">
                {tab.cta.label}
                <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
              </ButtonLink>
            </div>
          )}
        </div>

        <p className="px-2 pt-2.5 pb-1 text-[13px] text-[#5B6B76]">
          Free matching — or just tell us what you need on WhatsApp and we&apos;ll shortlist for you.
        </p>
      </div>
    </div>
  )
}
