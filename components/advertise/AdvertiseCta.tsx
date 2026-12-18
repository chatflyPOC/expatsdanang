import Link from 'next/link'
import { clsx } from 'clsx'
import { PenIcon, PinIcon } from '@/components/icons'
import { PACKAGES, formatUsd } from '@/lib/advertise'

const COPY = {
  listing: {
    icon: PinIcon,
    title: 'Run a business expats use?',
    text: 'Add it to the directory with your own photos, hours and contact links.',
    cta: 'Get listed',
  },
  guide: {
    icon: PenIcon,
    title: 'Know something expats should know?',
    text: 'Publish a sponsored guide with your name and a link to your business.',
    cta: 'Submit a guide',
  },
} as const

/** Quiet entry point to /advertise, placed below the content it relates to. */
export function AdvertiseCta({ kind, className }: { kind: 'listing' | 'guide'; className?: string }) {
  const c = COPY[kind]
  const pkg = PACKAGES[kind]
  const Icon = c.icon
  return (
    <div className={clsx('flex flex-col sm:flex-row sm:items-center gap-4 border border-dashed border-[#B6E5D4] bg-[#f6fcfa] rounded-2xl p-5', className)}>
      <div className="w-10 h-10 rounded-xl bg-white border border-[#B6E5D4] flex items-center justify-center flex-none">
        <Icon size={18} className="text-[#1D9E75]" />
      </div>
      <div className="flex-1">
        <p className="font-semibold text-gray-900">{c.title}</p>
        <p className="text-sm text-gray-500">
          {c.text} {formatUsd(pkg.priceUsd)} for {pkg.durationMonths} months.
        </p>
      </div>
      <Link
        href={pkg.formPath}
        className="inline-flex items-center justify-center text-sm font-medium text-[#0F6E56] border border-[#1D9E75] px-4 py-2 rounded-full hover:bg-[#1D9E75] hover:text-white transition-colors flex-none"
      >
        {c.cta} →
      </Link>
    </div>
  )
}
