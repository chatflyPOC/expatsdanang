'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BuildingIcon, ChatIcon, HomeIcon, StorefrontIcon, StoryIcon } from '@/components/icons'
import { whatsappHref } from '@/lib/contact'

const TABS = [
  { label: 'Home', href: '/', icon: HomeIcon, exact: true },
  { label: 'Housing', href: '/housing', icon: BuildingIcon },
  { label: 'Directory', href: '/directory', icon: StorefrontIcon },
  { label: 'Stories', href: '/stories', icon: StoryIcon },
] as const

/**
 * Detail pages that pin their own price + enquiry bar to the bottom of the
 * screen. Two fixed bars would stack, so the tab bar steps aside there.
 */
function hasOwnBottomBar(pathname: string) {
  return /^\/rentals\/[^/]+/.test(pathname) || /^\/motorbike-rental\/[^/]+/.test(pathname)
}

const itemClass =
  'group flex flex-col items-center justify-center gap-1 h-full rounded-xl text-[11px] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C]'

/**
 * Phone and tablet navigation, pinned to the bottom of the screen. It replaces
 * the floating WhatsApp bubble and back-to-top button below 1024px: those two
 * covered the cards' own buttons.
 *
 * The active tab gets a soft pill behind its icon; WhatsApp sits in the middle
 * as a solid green tile on the same baseline as the others, not a bubble
 * floating over the bar.
 */
export function MobileTabBar() {
  const pathname = usePathname() ?? '/'
  if (hasOwnBottomBar(pathname)) return null

  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href : pathname === href || pathname.startsWith(href + '/')

  const [first, second, third, fourth] = TABS

  return (
    <>
      {/* Keeps the footer's last line clear of the fixed bar */}
      <div className="h-[72px] lg:hidden" aria-hidden="true" />
      <nav
        aria-label="Quick navigation"
        className="lg:hidden fixed inset-x-0 bottom-0 z-40 bg-white border-t border-[#E7E4DC] pb-[env(safe-area-inset-bottom)] print:hidden"
      >
        <div className="grid grid-cols-5 h-16 max-w-lg mx-auto px-1">
          <TabLink tab={first} active={isActive(first.href, true)} />
          <TabLink tab={second} active={isActive(second.href)} />
          <a
            href={whatsappHref('Hi! I found your site and need some help in Da Nang.')}
            target="_blank"
            rel="noopener noreferrer"
            className={`${itemClass} font-bold text-[#0E1E2B]`}
          >
            <span className="w-12 h-8 rounded-[10px] bg-[#25D366] text-[#06301F] flex items-center justify-center shadow-[inset_0_-2px_0_rgba(0,0,0,0.16)] transition-transform group-active:scale-90">
              <ChatIcon size={20} strokeWidth={2} />
            </span>
            WhatsApp
          </a>
          <TabLink tab={third} active={isActive(third.href)} />
          <TabLink tab={fourth} active={isActive(fourth.href)} />
        </div>
      </nav>
    </>
  )
}

function TabLink({ tab, active }: { tab: (typeof TABS)[number]; active: boolean }) {
  const Icon = tab.icon
  return (
    <Link
      href={tab.href}
      aria-current={active ? 'page' : undefined}
      className={`${itemClass} ${active ? 'text-[#0F6E56] font-bold' : 'text-[#5B6B76] font-semibold'}`}
    >
      <span
        className={`w-12 h-8 rounded-[10px] flex items-center justify-center transition-[background-color,transform] group-active:scale-90 ${
          active ? 'bg-[#E1F5EE]' : 'group-hover:bg-[#F4F2EC]'
        }`}
      >
        <Icon size={22} strokeWidth={active ? 2 : 1.75} />
      </span>
      {tab.label}
    </Link>
  )
}
