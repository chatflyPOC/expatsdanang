import Image from 'next/image'
import Link from 'next/link'
import { ArrowRightIcon, BookIcon, BuildingIcon, PassportIcon, ScooterIcon, StorefrontIcon } from '@/components/icons'

const HUBS = [
  {
    title: 'Motorbikes',
    text: 'Scooters delivered to your door, by the day or month',
    href: '/motorbike-rental',
    icon: ScooterIcon,
    mark: 'bg-[#FDF1DC] text-[#8A5A0B]',
  },
  {
    title: 'Visa & papers',
    text: 'Extensions, TRC, residence registration',
    href: '/services/visa-documents',
    icon: PassportIcon,
    mark: 'bg-[#E3F1F8] text-[#0A3A5C]',
  },
  {
    title: 'Directory',
    text: 'Places that work in English',
    href: '/directory',
    icon: StorefrontIcon,
    mark: 'bg-[#E1F5EE] text-[#0F6E56]',
  },
  {
    title: 'Guides',
    text: 'Costs, areas and your first week',
    href: '/guides',
    icon: BookIcon,
    mark: 'bg-[#F1EEE6] text-[#3E4E59]',
  },
]

interface Props {
  directoryCount?: number
  /** A real listing photo for the housing tile; the tile still works without one. */
  housingPhoto?: string
}

/**
 * "Start here" under the hero: housing as one large tile built around a real
 * listing photo, and the other four hubs as an index — one bordered list with
 * rows, rather than four look-alike cards. Tablet and desktop only; on phones
 * the hero's shortcuts do the same job one screen higher.
 */
export function StartHere({ directoryCount, housingPhoto }: Props) {
  return (
    <section className="hidden sm:block px-4 sm:px-6 lg:px-8 pb-20 lg:pb-24">
      <div className="max-w-[1200px] mx-auto flex flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-3">
          <h2 className="font-display text-[34px] lg:text-[42px] font-extrabold leading-[1.06] tracking-[-0.03em] text-[#0E1E2B] max-w-[38rem] [text-wrap:balance]">
            Everything you&apos;d ask a friend who lives here
          </h2>
          <p className="max-w-[23rem] text-[15px] leading-relaxed text-[#3E4E59]">
            Pick what you need. Every option ends with a real person on WhatsApp, not a form that disappears.
          </p>
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] gap-5">
          <Link
            href="/housing"
            className="group flex flex-col rounded-[22px] bg-[#0F6E56] p-2 text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C]"
          >
            <span className="relative block h-[220px] overflow-hidden rounded-[16px] bg-[#16876A]">
              {housingPhoto ? (
                <Image
                  src={housingPhoto}
                  alt=""
                  fill
                  sizes="(min-width: 1024px) 600px, 100vw"
                  className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                />
              ) : (
                <span className="absolute inset-0 flex items-center justify-center text-[#BFE8D9]">
                  <BuildingIcon size={56} strokeWidth={1.25} />
                </span>
              )}
              <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-md bg-white px-2 py-1 text-xs font-bold text-[#0F6E56]">
                <BuildingIcon size={14} /> Housing
              </span>
            </span>
            <span className="flex items-end justify-between gap-6 px-4 pt-5 pb-4">
              <span className="flex flex-col gap-2">
                <span className="font-display text-[28px] lg:text-[30px] font-extrabold leading-[1.08] tracking-[-0.02em] [text-wrap:balance]">
                  Apartments, studios and houses to rent
                </span>
                <span className="text-[15px] text-[#D5F0E6] max-w-[26rem]">
                  Deposit, minimum term and monthly price stated up front.
                </span>
              </span>
              <span
                aria-hidden="true"
                className="size-12 shrink-0 rounded-xl bg-white text-[#0F6E56] flex items-center justify-center transition-transform group-hover:translate-x-0.5 group-active:scale-95"
              >
                <ArrowRightIcon size={20} />
              </span>
            </span>
          </Link>

          <ul className="rounded-[22px] border border-[#E7E4DC] bg-white divide-y divide-[#EFECE4] overflow-hidden">
            {HUBS.map(({ title, text, href, icon: Icon, mark }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex items-center gap-4 px-5 py-[18px] transition-colors hover:bg-[#FBFAF6] active:bg-[#F4F2EC] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C]"
                >
                  <span className={`size-12 shrink-0 rounded-[14px] flex items-center justify-center ${mark}`}>
                    <Icon size={24} />
                  </span>
                  <span className="flex-1 min-w-0">
                    <b className="block text-[17px] font-bold text-[#0E1E2B] leading-tight">{title}</b>
                    <span className="block text-sm text-[#5B6B76] mt-0.5">
                      {href === '/directory' && directoryCount ? `${directoryCount} places that work in English` : text}
                    </span>
                  </span>
                  <ArrowRightIcon
                    size={18}
                    className="shrink-0 text-[#9AA5AD] transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-[#0F6E56]"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
