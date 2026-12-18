'use client'
import { useEffect, type ReactNode } from 'react'
import { clsx } from 'clsx'
import { CloseIcon, FiltersIcon } from '@/components/icons'
import { Button, IconButton } from '@/components/ui/Button'

/**
 * Shared filter UI for the listing pages (housing, motorbikes): a card that
 * sits in the left column on desktop and a drawer that slides in from the left
 * on mobile. Each page supplies its own groups as children.
 */

export type FilterPanelVariant = 'sidebar' | 'drawer'

export function FilterPanel({
  variant = 'sidebar',
  activeCount,
  onClear,
  onClose,
  footer,
  children,
}: {
  /** `sidebar`: bordered card stuck beside the listings on desktop. `drawer`: flat, fills the mobile drawer. */
  variant?: FilterPanelVariant
  activeCount: number
  onClear: () => void
  /** Drawer only: shows a close button in the header. */
  onClose?: () => void
  /** Rendered under the groups, e.g. a call to action. */
  footer?: ReactNode
  children: ReactNode
}) {
  const pad = variant === 'sidebar' ? 'px-5' : 'px-4'

  return (
    <aside
      aria-label="Filters"
      className={clsx(
        'bg-white',
        variant === 'sidebar' &&
          'rounded-2xl border border-[#E5E7EB] lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto overscroll-contain'
      )}
    >
      {/* Header */}
      <div
        className={clsx(
          'sticky top-0 z-10 flex items-center justify-between gap-2 bg-white border-b border-[#E5E7EB]',
          variant === 'sidebar' ? 'px-5 py-4 rounded-t-2xl' : 'px-4 py-3'
        )}
      >
        <p className="flex items-center gap-2 text-[15px] font-semibold text-gray-900">
          <FiltersIcon size={16} className="text-[#1D9E75]" />
          Filters
          {activeCount > 0 && (
            <span className="inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-full bg-[#1D9E75] text-white text-[11px] font-semibold tabular-nums">
              {activeCount}
            </span>
          )}
        </p>
        <div className="flex items-center gap-1">
          {activeCount > 0 && (
            <button
              type="button"
              onClick={onClear}
              className="text-xs font-medium text-[#1D9E75] px-2 py-1 rounded-md hover:bg-[#E1F5EE] hover:text-[#0F6E56] transition-colors"
            >
              Clear all
            </button>
          )}
          {onClose && (
            <IconButton label="Close filters" variant="quiet" size="sm" className="-mr-2" onClick={onClose}>
              <CloseIcon />
            </IconButton>
          )}
        </div>
      </div>

      <div className={clsx('divide-y divide-[#F0EEE8]', pad)}>{children}</div>

      {footer && <div className={clsx('pb-5', pad)}>{footer}</div>}
    </aside>
  )
}

export function FilterGroup({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="py-5">
      <p className="text-[13px] font-semibold text-gray-900 mb-3">{title}</p>
      {children}
    </div>
  )
}

/** Wrapping row of chips. */
export function FilterChips({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap gap-1.5">{children}</div>
}

export function FilterChip({ active, onClick, children }: {
  active: boolean
  onClick: () => void
  children: ReactNode
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={clsx(
        'text-xs px-3 py-1.5 rounded-full border transition-colors',
        active
          ? 'bg-[#E1F5EE] text-[#085041] border-[#5DCAA5] font-medium'
          : 'border-[#E5E7EB] text-gray-600 hover:border-[#5DCAA5] hover:bg-[#F6FBF9]'
      )}
    >
      {children}
    </button>
  )
}

/** Stacked on/off options, for "must-haves". */
export function FilterCheckboxes({ options }: {
  options: { key: string; label: string; checked: boolean; onChange: (checked: boolean) => void }[]
}) {
  return (
    <div className="space-y-2">
      {options.map(o => (
        <label key={o.key} className="flex items-center gap-2.5 cursor-pointer text-sm text-gray-700">
          <input
            type="checkbox"
            checked={o.checked}
            onChange={e => o.onChange(e.target.checked)}
            className="accent-[#1D9E75] w-3.5 h-3.5"
          />
          {o.label}
        </label>
      ))}
    </div>
  )
}

/**
 * Mobile drawer around a `FilterPanel variant="drawer"`. It stays open while
 * filters change, so several can be picked in one go, and closes from the
 * results button, the backdrop or Escape.
 */
export function FilterDrawer({
  open,
  onClose,
  resultLabel,
  loading,
  children,
}: {
  open: boolean
  onClose: () => void
  /** Footer button text, e.g. "Show 10 listings". */
  resultLabel: string
  loading?: boolean
  children: ReactNode
}) {
  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-xl flex flex-col">
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        <div className="border-t border-[#E5E7EB] p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Button block loading={loading} onClick={onClose}>
            {resultLabel}
          </Button>
        </div>
      </div>
    </div>
  )
}
