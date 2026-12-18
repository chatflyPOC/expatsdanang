'use client'
import { useState, useEffect } from 'react'
import { clsx } from 'clsx'
import { HeartIcon } from '@/components/icons'

const KEY = 'housing_wishlist'

function getWishlist(): string[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '[]')
  } catch {
    return []
  }
}

/**
 * Save-for-later heart on listing photos. 36px to look at, 44px to hit (the
 * ::before grows the target), and the press scales it the way the site's
 * buttons do.
 */
export function WishlistButton({ listingId, className }: { listingId: string; className?: string }) {
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    setSaved(getWishlist().includes(listingId))
  }, [listingId])

  const toggle = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    const list = getWishlist()
    const next = list.includes(listingId)
      ? list.filter(id => id !== listingId)
      : [...list, listingId]
    localStorage.setItem(KEY, JSON.stringify(next))
    setSaved(!saved)
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Save to wishlist"
      aria-pressed={saved}
      className={clsx(
        "relative size-9 rounded-[10px] flex items-center justify-center transition-[color,background-color,transform] active:scale-90 before:absolute before:-inset-1 before:content-[''] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C]",
        saved
          ? 'bg-white text-[#E0475B]'
          : 'bg-white/90 text-[#3E4E59] hover:bg-white hover:text-[#E0475B]',
        className
      )}
    >
      <HeartIcon size={19} filled={saved} />
    </button>
  )
}
