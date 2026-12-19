'use client'
import { clsx } from 'clsx'
import { CheckIcon } from '@/components/icons'

interface ChipProps {
  label: string
  selected?: boolean
  onClick?: () => void
  /** `sm` for long lists of options, such as amenities. */
  size?: 'sm' | 'md'
  className?: string
}

/**
 * A pill you toggle. Pills are for chips only; buttons are rectangles. The
 * selected state adds a tick as well as colour, so it does not rest on colour.
 */
export function Chip({ label, selected, onClick, size = 'md', className }: ChipProps) {
  return (
    <button
      type="button"
      aria-pressed={!!selected}
      onClick={onClick}
      className={clsx(
        'inline-flex items-center gap-1.5 rounded-full border cursor-pointer select-none',
        'transition-[background-color,border-color,color,transform] duration-150 active:scale-[0.97]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C]',
        size === 'sm' ? 'h-9 px-3 text-[13px]' : 'h-10 px-4 text-sm',
        selected
          ? 'bg-[#E1F5EE] border-[#0F6E56] text-[#0B4D3C] font-bold'
          : 'bg-white border-[#D8D3C7] text-[#3E4E59] font-semibold hover:border-[#0E1E2B]/35 hover:text-[#0E1E2B]',
        className
      )}
    >
      {selected && <CheckIcon size={size === 'sm' ? 13 : 15} strokeWidth={2.5} className="-ml-0.5" />}
      {label}
    </button>
  )
}
