import Image from 'next/image'
import Link from 'next/link'
import { HeroSearchPanel } from '@/components/HeroSearchPanel'
import {
  BuildingIcon,
  CheckIcon,
  PassportIcon,
  PinIcon,
  ScooterIcon,
  StarIcon,
  StorefrontIcon,
  VerifiedIcon,
} from '@/components/icons'
import type { HousingListingPublic } from '@/types/housing'
import type { SiteStat } from '@/types'

/** Aerial of My Khe beach and the city — Unsplash, free licence. */
const HERO_PHOTO =
  'https://images.unsplash.com/photo-1674296067534-0f9769040781?auto=format&fit=crop&w=2400&q=75'

/** Figures shown when `site_stats` is empty or unreachable — the same ones the table holds. */
const FALLBACK = { rating: '4.9/5', expats_helped: '200+', reply_time: '2 hours' }

function stat(stats: SiteStat[], key: keyof typeof FALLBACK) {
  return stats.find((s) => s.key === key)?.value || FALLBACK[key]
}

/**
 * Phone shortcuts. Housing leads in solid teal; the other three share one quiet
 * style so the row reads as "one main thing, three others", not four candies.
 */
const QUICK_LINKS = [
  { label: 'Housing', href: '/housing', icon: BuildingIcon, tile: 'bg-[#0F6E56] text-white' },
  { label: 'Motorbikes', href: '/motorbike-rental', icon: ScooterIcon, tile: 'bg-white text-[#0E1E2B] ring-1 ring-inset ring-[#E2DED4]' },
  { label: 'Visa', href: '/services/visa-documents', icon: PassportIcon, tile: 'bg-white text-[#0E1E2B] ring-1 ring-inset ring-[#E2DED4]' },
  { label: 'Directory', href: '/directory', icon: StorefrontIcon, tile: 'bg-white text-[#0E1E2B] ring-1 ring-inset ring-[#E2DED4]' },
]

interface Props {
  stats: SiteStat[]
  /** First featured listing, shown as a card on the photo (desktop). */
  spotlight?: HousingListingPublic
}

/** A loose, hand-drawn wave under "Da Nang": the sea at My Khe, not a highlighter. */
function WaveMark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 220 16"
      preserveAspectRatio="none"
      className="absolute left-[2%] right-0 -bottom-[0.14em] h-[0.2em] w-[96%] text-[#F5A623]"
    >
      <path
        d="M3 10.5c13-6.5 24-7 36-1.5s24 6.2 37 .2 25-6.6 38-.6 24 6.4 37 .4 25-6.2 38-1.2c9 3.5 17 3.8 28 1"
        fill="none"
        stroke="currentColor"
        strokeWidth="3.25"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}

export function HeroSection({ stats, spotlight }: Props) {
  const rating = stat(stats, 'rating')
  const helped = stat(stats, 'expats_helped')
  const reply = stat(stats, 'reply_time')
  const spotlightPhoto = spotlight?.images?.[spotlight.cover_image_index ?? 0] ?? spotlight?.images?.[0]

  return (
    <section className="px-4 sm:px-6 lg:px-8 pt-7 sm:pt-10 lg:pt-14 pb-12 sm:pb-16 lg:pb-24">
      <div className="max-w-[1200px] mx-auto grid lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-10 lg:gap-14 items-center">
        {/* Copy + search */}
        <div className="flex flex-col gap-5 sm:gap-6 min-w-0">
          <p className="flex items-center gap-1.5 text-[13px] sm:text-sm font-semibold text-[#0F6E56]">
            <PinIcon size={16} />
            Da Nang, Vietnam
            <span className="hidden sm:inline font-medium text-[#5B6B76]">— run by people who live here</span>
          </p>
          {/* Not animated: the h1 is the LCP candidate on phones. */}
          <h1 className="font-display text-[40px] sm:text-[54px] lg:text-[62px] font-extrabold leading-[1.02] tracking-[-0.035em] text-[#0E1E2B] [text-wrap:balance]">
            Your local assistant in{' '}
            <span className="relative inline-block whitespace-nowrap">
              Da&nbsp;Nang
              <WaveMark />
            </span>
          </h1>
          <p className="text-[16px] sm:text-[18px] leading-[1.6] text-[#3E4E59] max-w-[33rem]">
            Housing, motorbikes, visas and everything in between — handled by people who actually live here.
          </p>

          <HeroSearchPanel />

          {/* Phones: one tap into each hub (desktop gets the "Start here" block below) */}
          <nav aria-label="Services" className="grid grid-cols-4 gap-2 sm:hidden">
            {QUICK_LINKS.map(({ label, href, icon: Icon, tile }) => (
              <Link
                key={href}
                href={href}
                className="group flex flex-col items-center gap-1.5 text-xs font-semibold text-[#0E1E2B] rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C]"
              >
                <span className={`w-full aspect-square max-w-[64px] rounded-2xl flex items-center justify-center transition-transform group-active:scale-95 ${tile}`}>
                  <Icon size={26} />
                </span>
                {label}
              </Link>
            ))}
          </nav>

          {/* Trust figures — a three-up strip on phones, an inline row above */}
          <dl className="grid grid-cols-3 divide-x divide-[#ECE9E1] rounded-xl border border-[#ECE9E1] bg-white py-3 text-center sm:hidden">
            <div><dt className="sr-only">Rating</dt><dd className="font-display text-lg font-extrabold tabular-nums text-[#0E1E2B] leading-tight">{rating}</dd><dd className="text-xs text-[#5B6B76]">rating</dd></div>
            <div><dt className="sr-only">Expats helped</dt><dd className="font-display text-lg font-extrabold tabular-nums text-[#0E1E2B] leading-tight">{helped}</dd><dd className="text-xs text-[#5B6B76]">expats helped</dd></div>
            <div><dt className="sr-only">Reply time</dt><dd className="font-display text-lg font-extrabold text-[#0E1E2B] leading-tight">{reply}</dd><dd className="text-xs text-[#5B6B76]">to reply</dd></div>
          </dl>
          <ul className="hidden sm:flex flex-wrap gap-x-6 gap-y-2 text-sm text-[#3E4E59]">
            <li className="flex items-center gap-1.5"><StarIcon size={17} filled className="text-[#E8961A]" /><b className="text-[#0E1E2B] tabular-nums">{rating}</b> rating</li>
            <li className="flex items-center gap-1.5"><CheckIcon size={17} className="text-[#0F6E56]" /><b className="text-[#0E1E2B] tabular-nums">{helped}</b> expats helped</li>
            <li className="flex items-center gap-1.5"><CheckIcon size={17} className="text-[#0F6E56]" />Replies within <b className="text-[#0E1E2B]">{reply}</b></li>
          </ul>
        </div>

        {/* Photo with one real listing on it — desktop only; phones go straight to the search */}
        <div className="relative hidden lg:block h-[580px]">
          <div className="absolute inset-y-0 right-0 left-12 overflow-hidden rounded-[24px] bg-[#BFDCD3]">
            <Image
              src={HERO_PHOTO}
              alt="Aerial view of My Khe beach and the Da Nang skyline"
              fill
              preload
              sizes="(min-width: 1024px) 560px, 1px"
              className="object-cover"
            />
            <p className="absolute right-3 bottom-3 flex items-center gap-1 rounded-md bg-[#0E1E2B]/75 px-2 py-1 text-xs font-medium text-white">
              <PinIcon size={13} /> My Khe Beach
            </p>
          </div>

          {spotlight && (
            <Link
              href={`/rentals/${spotlight.id}`}
              className="group absolute left-0 bottom-10 w-[330px] rounded-2xl bg-white p-2.5 pr-4 flex gap-3.5 items-center shadow-[0_1px_0_rgba(14,30,43,0.06),0_14px_32px_-12px_rgba(14,30,43,0.35)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C]"
            >
              {spotlightPhoto && (
                <span className="relative w-[88px] h-[88px] shrink-0 overflow-hidden rounded-[10px] bg-[#E3DED3]">
                  <Image src={spotlightPhoto} alt="" fill sizes="88px" className="object-cover transition-transform duration-500 group-hover:scale-105" />
                </span>
              )}
              <span className="flex min-w-0 flex-col gap-1">
                <span className="flex items-center gap-1 text-xs font-semibold text-[#0F6E56]">
                  <VerifiedIcon size={14} /> Checked by our team
                </span>
                <b className="text-[14px] leading-snug text-[#0E1E2B] line-clamp-2">{spotlight.title_en}</b>
                <span className="flex items-baseline gap-2">
                  <span className="font-display text-[20px] font-extrabold tabular-nums text-[#0E1E2B] leading-none">
                    ${spotlight.price_usd.toLocaleString()}
                    <span className="text-[13px] font-medium text-[#5B6B76]">/mo</span>
                  </span>
                  <span className="text-xs text-[#5B6B76] truncate">{spotlight.district_label}</span>
                </span>
              </span>
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
