'use client'
import { useState } from 'react'
import { clsx } from 'clsx'
import type { VideoCategory } from '@/lib/videos'

export interface VideoBrowserItem {
  id: string
  category: VideoCategory
  /** The card, rendered on the server and passed through as-is. */
  card: React.ReactNode
}

/**
 * Topic filter for /stories.
 *
 * The cards arrive already rendered on the server and every one stays in the
 * HTML; the filter only hides the ones outside the chosen topic. Crawlers and
 * visitors without JavaScript therefore get every summary on the page.
 */
export function VideosBrowser({ items, categories }: { items: VideoBrowserItem[]; categories: VideoCategory[] }) {
  const [active, setActive] = useState<VideoCategory | 'all'>('all')
  const count = (c: VideoCategory) => items.filter((i) => i.category === c).length

  return (
    <div>
      {categories.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Filter videos by topic">
          <FilterChip label={`All (${items.length})`} active={active === 'all'} onClick={() => setActive('all')} />
          {categories.map((c) => (
            <FilterChip key={c} label={`${c} (${count(c)})`} active={active === c} onClick={() => setActive(c)} />
          ))}
        </div>
      )}
      <div className="space-y-6">
        {items.map((item) => (
          <div key={item.id} hidden={active !== 'all' && item.category !== active}>
            {item.card}
          </div>
        ))}
      </div>
    </div>
  )
}

function FilterChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        'text-sm px-4 py-1.5 rounded-full border transition-colors',
        active
          ? 'bg-[#1D9E75] text-white border-[#1D9E75]'
          : 'bg-white border-[#E5E7EB] text-gray-600 hover:border-[#1D9E75] hover:text-[#0F6E56]'
      )}
    >
      {label}
    </button>
  )
}
