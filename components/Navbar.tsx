'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState, useEffect, useRef } from 'react'
import { Logo } from '@/components/Logo'
import { ArrowRightIcon, ChatIcon, ChevronDownIcon, CloseIcon, MenuIcon } from '@/components/icons'
import { ButtonLink, IconButton } from '@/components/ui/Button'
import { whatsappHref } from '@/lib/contact'

// Top-level tabs. FAQ and About live in the footer (and the mobile menu), so
// the desktop bar stays short enough to read at a glance.
const NAV_PRIMARY = [
  { label: 'Housing', href: '/housing', match: '/housing' },
  { label: 'Motorbikes', href: '/motorbike-rental', match: '/motorbike-rental' },
  { label: 'Events', href: '/events', match: '/events' },
  { label: 'Directory', href: '/directory', match: '/directory' },
  { label: 'Stories', href: '/stories', match: '/stories' },
  { label: 'Guides', href: '/guides', match: '/guides' },
]

// The remaining services, behind one "Services" menu
const SERVICES_DROPDOWN = [
  { label: 'Airport Transfer', href: '/services/airport-transfer' },
  { label: 'Visa & Documents', href: '/services/visa-documents' },
  { label: 'Bank Account', href: '/services/bank-account' },
  { label: 'Translation', href: '/services/translation' },
]

// Mobile menu only
const NAV_SECONDARY = [
  { label: 'FAQ', href: '/faq', match: '/faq' },
  { label: 'About', href: '/about', match: '/about' },
  { label: 'For businesses', href: '/advertise', match: '/advertise' },
]

// The way in for businesses. A plain text link, never a tab: the bar is for
// expats. From 1280px it sits beside the buttons; between 1024 and 1279px the
// bar has no room for it, so it moves to the foot of the Services menu. The
// WhatsApp button shrinks to its icon there for the same reason.
const BUSINESS_LINK = { label: 'For businesses', href: '/advertise', match: '/advertise' }

const WA_HREF = whatsappHref('Hi! I need some help in Da Nang.')

export function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const servicesRef = useRef<HTMLDivElement>(null)
  const pathname = usePathname()

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (servicesRef.current && !servicesRef.current.contains(e.target as Node)) {
        setServicesOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const isActive = (match: string) => pathname === match || pathname.startsWith(match + '/')
  const isServicesActive = SERVICES_DROPDOWN.some((s) => isActive(s.href))

  // Current page: ink text with a short teal rule under it. Not a pill, so the
  // bar's only filled shape is the "Get help" button.
  const tabClass = (active: boolean) =>
    `relative inline-flex items-center h-11 px-3 text-[15px] rounded-lg transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C] after:absolute after:left-3 after:right-3 after:bottom-1.5 after:h-[2px] after:rounded-full after:transition-colors ${
      active
        ? 'text-[#0E1E2B] font-bold after:bg-[#0F6E56]'
        : 'text-[#3E4E59] font-semibold hover:text-[#0E1E2B] after:bg-transparent hover:after:bg-[#D8D3C7]'
    }`

  return (
    <header className="sticky top-0 z-50">
      <nav
        className={`border-b transition-[background-color,border-color,box-shadow] duration-300 ${
          scrolled
            ? 'bg-[#FBFAF6]/95 backdrop-blur-md border-[#E7E4DC] shadow-[0_6px_18px_-14px_rgba(14,30,43,0.3)]'
            : 'bg-[#FBFAF6] border-transparent'
        }`}
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-6 h-16 lg:h-[72px]">
          <Link href="/" className="flex items-center shrink-0" aria-label="Expats Da Nang — home">
            <Logo />
          </Link>

          {/* Desktop links */}
          <div className="hidden lg:flex items-center gap-0.5 flex-1">
            {NAV_PRIMARY.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                aria-current={isActive(l.match) ? 'page' : undefined}
                className={tabClass(isActive(l.match))}
              >
                {l.label}
              </Link>
            ))}

            <div
              ref={servicesRef}
              className="relative"
              onMouseEnter={() => setServicesOpen(true)}
              onMouseLeave={() => setServicesOpen(false)}
            >
              <button
                type="button"
                onClick={() => setServicesOpen((o) => !o)}
                className={`gap-1 ${tabClass(isServicesActive)}`}
                aria-expanded={servicesOpen}
                aria-haspopup="true"
              >
                Services
                <ChevronDownIcon
                  size={16}
                  className={`transition-transform duration-200 ${servicesOpen ? 'rotate-180' : ''}`}
                />
              </button>

              {servicesOpen && (
                <div className="absolute top-full left-0 pt-1.5 w-60">
                  <div className="bg-white rounded-[14px] shadow-[0_14px_36px_-14px_rgba(14,30,43,0.35)] border border-[#E7E4DC] p-1.5 animate-fade-in">
                    {SERVICES_DROPDOWN.map((s) => (
                      <Link
                        key={s.href}
                        href={s.href}
                        className={`flex items-center min-h-11 px-3 rounded-[10px] text-[15px] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C] ${
                          isActive(s.href)
                            ? 'text-[#0F6E56] font-bold bg-[#E1F5EE]'
                            : 'text-[#3E4E59] font-semibold hover:bg-[#F4F2EC] hover:text-[#0E1E2B]'
                        }`}
                        onClick={() => setServicesOpen(false)}
                      >
                        {s.label}
                      </Link>
                    ))}
                    <div className="xl:hidden">
                      <div className="my-1.5 mx-3 border-t border-[#ECE9E1]" />
                      <Link
                        href={BUSINESS_LINK.href}
                        className={`flex flex-col justify-center min-h-11 px-3 py-2 rounded-[10px] transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C] ${
                          isActive(BUSINESS_LINK.match) ? 'bg-[#E1F5EE]' : 'hover:bg-[#F4F2EC]'
                        }`}
                        onClick={() => setServicesOpen(false)}
                      >
                        <span className="text-[15px] font-semibold text-[#0E1E2B]">{BUSINESS_LINK.label}</span>
                        <span className="text-[13px] text-[#5B6B76]">List your place, event or guide</span>
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right actions */}
          <div className="hidden lg:flex items-center gap-2 shrink-0">
            <Link
              href={BUSINESS_LINK.href}
              aria-current={isActive(BUSINESS_LINK.match) ? 'page' : undefined}
              className={`hidden xl:inline-flex items-center h-11 px-2.5 mr-1 text-sm rounded-lg transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0A3A5C] ${
                isActive(BUSINESS_LINK.match)
                  ? 'text-[#0E1E2B] font-bold'
                  : 'text-[#5B6B76] font-semibold hover:text-[#0E1E2B]'
              }`}
            >
              {BUSINESS_LINK.label}
            </Link>
            <ButtonLink href={WA_HREF} variant="secondary" aria-label="WhatsApp" className="max-xl:w-11 max-xl:px-0">
              <ChatIcon className="text-[#149447]" /> <span className="max-xl:hidden">WhatsApp</span>
            </ButtonLink>
            <ButtonLink href="/get-help">
              Get help <ArrowRightIcon className="transition-transform group-hover/btn:translate-x-0.5" />
            </ButtonLink>
          </div>

          {/* Below 1024px: the bottom tab bar carries WhatsApp, so the header only needs the menu */}
          <IconButton
            label={open ? 'Close menu' : 'Open menu'}
            variant="quiet"
            className="lg:hidden -mr-2.5"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
          >
            {open ? <CloseIcon /> : <MenuIcon />}
          </IconButton>
        </div>

        {/* Mobile panel */}
        {open && (
          <div
            className="lg:hidden border-t border-[#ECE9E1] bg-[#FBFAF6] px-4 py-4 flex flex-col gap-1 animate-fade-up max-h-[calc(100svh-64px)] overflow-y-auto"
            onClick={(e) => {
              // Any link tapped in the panel navigates away, so close it
              if ((e.target as HTMLElement).closest('a')) setOpen(false)
            }}
          >
            {NAV_PRIMARY.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3 py-3 rounded-xl text-[15px] font-semibold ${
                  isActive(l.match) ? 'bg-[#E1F5EE] text-[#0F6E56]' : 'text-[#0E1E2B] hover:bg-black/[0.04]'
                }`}
              >
                {l.label}
              </Link>
            ))}
            <div className="my-1 border-t border-[#ECE9E1]" />
            <p className="px-3 pt-1 pb-1 text-xs font-semibold uppercase tracking-widest text-[#5B6B76]">Services</p>
            {SERVICES_DROPDOWN.map((s) => (
              <Link
                key={s.href}
                href={s.href}
                className={`px-3 py-2.5 rounded-xl text-[15px] ${
                  isActive(s.href) ? 'bg-[#E1F5EE] text-[#0F6E56] font-semibold' : 'text-[#3E4E59] hover:bg-black/[0.04]'
                }`}
              >
                {s.label}
              </Link>
            ))}
            <div className="my-1 border-t border-[#ECE9E1]" />
            {NAV_SECONDARY.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`px-3 py-2.5 rounded-xl text-[15px] ${
                  isActive(l.match) ? 'bg-[#E1F5EE] text-[#0F6E56] font-semibold' : 'text-[#3E4E59] hover:bg-black/[0.04]'
                }`}
              >
                {l.label}
              </Link>
            ))}
            <ButtonLink href="/get-help" size="lg" block className="mt-3">
              Get help <ArrowRightIcon />
            </ButtonLink>
          </div>
        )}
      </nav>
    </header>
  )
}
