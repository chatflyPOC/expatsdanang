'use client'
import { useState } from 'react'
import { clsx } from 'clsx'
import type { StoryTopic } from '@/lib/videos'

export interface VideoBrowserItem {
  id: string
  /** Every topic the story belongs to; it shows under each of them. */
  topics: StoryTopic[]
  /** The card, rendered on the server and passed through as-is. */
  card: React.ReactNode
}

/**
 * Topic filter for the /stories grid.
 *
 * The cards arrive already rendered on the server and every one stays in the
 * HTML; the filter only hides the ones outside the chosen topic. Crawlers and
 * visitors without JavaScript therefore get every summary on the page.
 */
export function VideosBrowser({ items, topics }: { items: VideoBrowserItem[]; topics: { id: StoryTopic; label: string }[] }) {
  const [active, setActive] = useState<StoryTopic | 'all'>('all')
  const count = (t: StoryTopic) => items.filter((i) => i.topics.includes(t)).length

  return (
    <div>
      {topics.length > 1 && (
        <div className="flex flex-wrap gap-2 mb-8" role="group" aria-label="Filter videos by topic">
          <FilterChip label={`All (${items.length})`} active={active === 'all'} onClick={() => setActive('all')} />
          {topics.map((t) => (
            <FilterChip key={t.id} label={`${t.label} (${count(t.id)})`} active={active === t.id} onClick={() => setActive(t.id)} />
          ))}
        </div>
      )}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div key={item.id} hidden={active !== 'all' && !item.topics.includes(active)} className="[&>*]:h-full">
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
