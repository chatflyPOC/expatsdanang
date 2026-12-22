'use client'
import { useEffect, useState } from 'react'
import { usePathname } from 'next/navigation'
import { ArrowUpIcon, ChatIcon, CloseIcon } from '@/components/icons'
import { Button, ButtonLink, IconButton } from '@/components/ui/Button'
import { whatsappHref } from '@/lib/contact'

const WA_HREF = whatsappHref('Hi! I found your site and need some help in Da Nang.')

/**
 * Detail pages pin their own price + enquiry bar to the bottom of the screen
 * below 1024px, so the chat button moves up above it there.
 */
function hasOwnBottomBar(pathname: string) {
  return /^\/rentals\/[^/]+/.test(pathname) || /^\/motorbike-rental\/[^/]+/.test(pathname)
}

const AUTO_OPEN_MS = 2000

/**
 * Whether the card has had its one showing this visit. A session cookie, not
 * sessionStorage: storage is per tab, so every guide opened in a new tab would
 * greet the reader again.
 */
const wasShown = () => document.cookie.split('; ').includes('chat_shown=1')
const markShown = () => { document.cookie = 'chat_shown=1; path=/; samesite=lax' }

/**
 * Global floating actions:
 *  - WhatsApp quick-chat button with a small card that opens above it
 *    (every screen size, bottom right). It opens by itself once per visit,
 *    two seconds after the first page loads.
 *  - Back-to-top button that appears after scrolling (desktop only)
 *
 * No pulsing ring: the button sits in the same corner on every page, and a
 * ring that never stops moving reads as an ad, not as a person to message.
 */
export function FloatingActions() {
  const [showTop, setShowTop] = useState(false)
  const [open, setOpen] = useState(false)
  const pathname = usePathname() ?? '/'
  const lift = hasOwnBottomBar(pathname)

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 600)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    if (wasShown()) return
    const timer = setTimeout(() => {
      // Checked again: the visitor may have used the button in the meantime.
      if (wasShown()) return
      markShown()
      setOpen(true)
    }, AUTO_OPEN_MS)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div
      className={`fixed right-4 lg:right-5 z-50 flex flex-col items-end gap-3 print:hidden ${
        lift ? 'bottom-[calc(96px+env(safe-area-inset-bottom))] lg:bottom-5' : 'bottom-[calc(16px+env(safe-area-inset-bottom))] lg:bottom-5'
      }`}
    >
      {showTop && (
        // Desktop only: on phones the corner is kept for the chat button alone
        <span className="hidden lg:block">
        <IconButton
          label="Back to top"
          variant="secondary"
          className="animate-fade-in shadow-[0_6px_16px_-10px_rgba(14,30,43,0.4)]"
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        >
          <ArrowUpIcon />
        </IconButton>
        </span>
      )}

      {open && (
        <div
          id="chat-card"
          className="animate-fade-up w-[min(300px,calc(100vw-32px))] bg-white rounded-2xl shadow-[0_18px_44px_-16px_rgba(14,30,43,0.4)] border border-[#E7E4DC] overflow-hidden"
        >
          <div className="flex items-start justify-between gap-3 px-4 pt-4">
            <div>
              <p className="flex items-center gap-2 text-[15px] font-bold text-[#0E1E2B]">
                <span className="size-2 rounded-full bg-[#25D366]" aria-hidden="true" />
                Expats Da Nang
              </p>
              <p className="text-[13px] text-[#5B6B76]">Usually replies within a couple of hours</p>
            </div>
            <IconButton label="Close chat" variant="quiet" size="sm" className="-mr-2 -mt-2" onClick={() => setOpen(false)}>
              <CloseIcon />
            </IconButton>
          </div>
          <div className="p-4 pt-3 flex flex-col gap-4">
            <p className="text-sm text-[#3E4E59] leading-relaxed">
              Need help with something in Da Nang? Send us a message on WhatsApp and a person who lives here will answer.
            </p>
            <ButtonLink href={WA_HREF} variant="whatsapp" block>
              <ChatIcon /> Start a chat
            </ButtonLink>
          </div>
        </div>
      )}

      {/* The drop shadow lives on a wrapper so it doesn't fight the variant's own inset shade */}
      <span className="rounded-[14px] shadow-[0_10px_24px_-10px_rgba(6,48,31,0.55)]">
        <Button
          variant="whatsapp"
          iconOnly
          size="lg"
          aria-label={open ? 'Close chat' : 'Chat on WhatsApp'}
          aria-expanded={open}
          aria-controls="chat-card"
          onClick={() => {
            markShown()
            setOpen((o) => !o)
          }}
        >
          {open ? <CloseIcon /> : <ChatIcon />}
        </Button>
      </span>
    </div>
  )
}
