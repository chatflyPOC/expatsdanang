'use client'
import { useState } from 'react'
import { InquiryForm } from '@/components/housing/InquiryForm'
import { ArrowRightIcon } from '@/components/icons'
import { Button } from '@/components/ui/Button'

interface Props {
  listingId: string
  listingTitle: string
  priceUsd: number
  priceVnd: number | null
}

export function StickyMobileBar({ listingId, listingTitle, priceUsd, priceVnd }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      {/* Only visible on mobile (hidden on lg+) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-[#ECE9E1] shadow-[0_-10px_30px_rgba(14,30,43,0.06)] pb-[env(safe-area-inset-bottom)]">
        <div className="flex items-center gap-3 px-4 py-3 max-w-lg mx-auto">
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-medium text-[#5B6B76] leading-none mb-1">from</p>
            <p className="font-display text-2xl font-extrabold tabular-nums text-[#0E1E2B] leading-none">
              ${priceUsd.toLocaleString()}
              <span className="text-xs font-medium text-[#5B6B76]">/mo</span>
            </p>
            {priceVnd && (
              <p className="text-[11px] text-[#5B6B76] mt-1 tabular-nums">
                ≈ {(priceVnd / 1_000_000).toFixed(0)}M ₫
              </p>
            )}
          </div>
          <Button size="lg" onClick={() => setOpen(true)}>
            Request a viewing <ArrowRightIcon />
          </Button>
        </div>
      </div>

      {open && (
        <InquiryForm
          listingId={listingId}
          listingTitle={listingTitle}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
