'use client'
import { useState } from 'react'
import { MotorbikeInquiryForm } from './MotorbikeInquiryForm'
import { Button } from '@/components/ui/Button'
import { ArrowRightIcon } from '@/components/icons'

interface Props {
  listingId: string
  listingTitle: string
  pricePerDay: number
  deliveryAvailable?: boolean
  deliveryFeeUsd?: number | null
}

export function MotorbikeStickyBar({ listingId, listingTitle, pricePerDay, deliveryAvailable, deliveryFeeUsd }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <>
      <div className="fixed bottom-0 left-0 right-0 z-40 lg:hidden bg-white/95 backdrop-blur-md border-t border-[#E5E7EB] shadow-[0_-4px_24px_-4px_rgba(0,0,0,0.12)]">
        <div className="flex items-center gap-3 px-4 py-3 max-w-lg mx-auto">
          <div className="flex-1">
            <p className="text-[10px] text-gray-400 leading-none mb-0.5">from</p>
            <p className="text-xl font-bold text-[#0F6E56] leading-none">
              ${pricePerDay}
              <span className="text-xs font-normal text-gray-400">/day</span>
            </p>
          </div>
          <Button size="lg" className="flex-none whitespace-nowrap" onClick={() => setOpen(true)}>
            Book or inquire <ArrowRightIcon />
          </Button>
        </div>
      </div>

      {open && (
        <MotorbikeInquiryForm
          listingId={listingId}
          listingTitle={listingTitle}
          pricePerDay={pricePerDay}
          deliveryAvailable={deliveryAvailable}
          deliveryFeeUsd={deliveryFeeUsd}
          onClose={() => setOpen(false)}
        />
      )}
    </>
  )
}
