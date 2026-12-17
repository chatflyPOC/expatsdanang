import Link from 'next/link'
import { Play } from 'lucide-react'
import { formatDuration, primaryTopic, storyPath, TOPIC_PALETTE, topicLabel, type PublicVideo } from '@/lib/videos'

interface StoryCardProps {
  video: PublicVideo
  /** h2 when the cards are the page's main list, h3 under a section heading. */
  headingLevel?: 2 | 3
}

/**
 * A compact story tile for lists (/stories, the homepage, "More stories").
 *
 * The whole card is one link to the story's own page, where the video plays and
 * the full summary sits. The poster is drawn in CSS from the story's topic, so a
 * grid of forty costs no image requests until someone opens one.
 */
export function StoryCard({ video, headingLevel = 2 }: StoryCardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const topic = primaryTopic(video)
  const palette = TOPIC_PALETTE[topic]
  const duration = formatDuration(video.duration_seconds)
  const lead = video.bullets[0]

  return (
    <article className="group relative flex flex-col h-full bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden transition-shadow hover:shadow-[0_12px_30px_-18px_rgba(10,58,92,0.45)] focus-within:ring-2 focus-within:ring-[#1D9E75]/40">
      <div
        className="relative aspect-[16/10] overflow-hidden"
        style={{ backgroundImage: `linear-gradient(135deg, ${palette.from}, ${palette.via} 55%, ${palette.to})` }}
      >
        {video.thumbnail_url ? (
          // An admin-uploaded poster in our bucket; fixed-ratio box, so no layout shift.
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={video.thumbnail_url}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <>
            <span aria-hidden className="absolute -top-12 -right-10 w-44 h-44 rounded-full blur-2xl opacity-40" style={{ backgroundColor: palette.glow }} />
            <span aria-hidden className="absolute -bottom-16 -left-10 w-40 h-40 rounded-full bg-white/20 blur-2xl" />
          </>
        )}
        <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/45 to-transparent" />

        <span className="absolute top-3 left-3 text-[11px] font-semibold text-white bg-white/20 border border-white/30 backdrop-blur-sm rounded-full px-2.5 py-1">
          {topicLabel(topic)}
        </span>
        <span
          aria-hidden
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/90 text-[#0A3A5C] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110"
        >
          <Play size={20} className="ml-0.5" fill="currentColor" />
        </span>
        <span className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 text-white text-xs font-medium">
          <span className="truncate">@{video.creator_handle}</span>
          {duration && <span className="flex-none bg-black/35 rounded-full px-2 py-0.5 tabular-nums">{duration}</span>}
        </span>
      </div>

      <div className="flex flex-col flex-1 p-5">
        <Heading className="text-base font-semibold text-gray-900 leading-snug">
          {/* Stretched link: the ::after covers the card, so the whole tile is the target. */}
          <Link href={storyPath(video.slug)} className="after:absolute after:inset-0 focus:outline-none group-hover:text-[#0F6E56]">
            {video.title}
          </Link>
        </Heading>
        {lead && <p className="mt-2 text-sm text-gray-600 leading-relaxed line-clamp-2">{lead}</p>}
        <p className="mt-auto pt-3 text-xs text-gray-500 truncate">
          Video by {video.creator_name || `@${video.creator_handle}`}
        </p>
      </div>
    </article>
  )
}
