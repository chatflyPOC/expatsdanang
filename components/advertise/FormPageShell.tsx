import Link from 'next/link'
import { ChevronRightIcon, StorefrontIcon } from '@/components/icons'

/**
 * Page frame shared by the two order forms: breadcrumb, heading, then the form
 * beside a sticky order summary (below it on small screens). A form that lays
 * out its own summary, because it changes as you type, leaves `aside` out.
 */
export function FormPageShell({
  crumb, title, intro, aside, children,
}: {
  crumb: string
  title: string
  intro: React.ReactNode
  aside?: React.ReactNode
  children: React.ReactNode
}) {
  return (
    <div className="bg-[#FBFAF6]">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20 sm:pt-10 sm:pb-24">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-[13px] text-[#5B6B76] mb-8">
          <Link href="/" className="hover:text-[#0E1E2B]">Home</Link>
          <ChevronRightIcon size={12} />
          <Link href="/advertise" className="hover:text-[#0E1E2B]">For businesses</Link>
          <ChevronRightIcon size={12} />
          <span className="text-[#0E1E2B]">{crumb}</span>
        </nav>

        <p className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#0F6E56]">
          <StorefrontIcon size={18} /> For businesses
        </p>
        <h1 className="font-display text-[32px] sm:text-[44px] font-extrabold leading-[1.06] tracking-[-0.035em] text-[#0E1E2B] mb-4 [text-wrap:balance]">
          {title}
        </h1>
        <div className="text-[17px] leading-relaxed text-[#3E4E59] max-w-[40rem] mb-10">{intro}</div>

        {aside ? (
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] gap-8 lg:gap-12">
            <div className="min-w-0">{children}</div>
            <aside className="lg:sticky lg:top-24 self-start">{aside}</aside>
          </div>
        ) : children}
      </div>
    </div>
  )
}
