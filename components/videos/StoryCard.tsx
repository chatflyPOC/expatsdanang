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
 * the full summary sits. Without an uploaded poster, the poster is the story's
 * title card drawn in CSS in its topic's colours, so a grid of forty costs no
 * image requests.
 */
export function StoryCard({ video, headingLevel = 2 }: StoryCardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const topic = primaryTopic(video)
  const palette = TOPIC_PALETTE[topic]
  const duration = formatDuration(video.duration_seconds)
  const lead = video.bullets[0]

  return (
    <article className="group relative flex flex-col h-full bg-white border border-[#E5E7EB] rounded-2xl overflow-hidden transition-shadow hover:shadow-[0_12px_30px_-18px_rgba(10,58,92,0.45)] focus-within:ring-2 focus-within:ring-[#1D9E75]/40">
      {video.thumbnail_url ? (
        <div className="relative aspect-[16/10] overflow-hidden bg-[#0A3A5C]">
          {/* An admin-uploaded poster in our bucket; fixed-ratio box, so no layout shift. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={video.thumbnail_url}
            alt=""
            loading="lazy"
            decoding="async"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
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
      ) : (
        // The same title card as the generated thumbnail (app/stories/[slug]/thumbnail.png),
        // drawn in CSS so it costs no image request and stays sharp at any width.
        // Text sizes follow the card's own width (container queries): the same card
        // sits four to a row on the homepage and full width on a phone.
        <div
          className="@container relative aspect-[16/10] overflow-hidden text-white"
          style={{ backgroundImage: `linear-gradient(135deg, ${palette.from}, ${palette.via} 55%, ${palette.to})` }}
        >
          <span aria-hidden className="absolute -top-14 right-[18%] w-48 h-48 rounded-full blur-2xl opacity-35" style={{ backgroundColor: palette.glow }} />
          <span aria-hidden className="absolute -bottom-20 -left-12 w-48 h-48 rounded-full bg-white/15 blur-2xl" />

          <div className="absolute inset-y-0 left-0 right-[31%] flex flex-col justify-between p-3.5 @xs:p-4">
            <span className="self-start text-[10px] @xs:text-[11px] font-semibold bg-white/20 border border-white/35 rounded-full px-2.5 py-0.5 @xs:py-1">
              {topicLabel(topic)}
            </span>
            {/* The heading below carries the title for screen readers and search. */}
            <p aria-hidden className="font-semibold leading-[1.18] tracking-[-0.01em] text-[14px] @xs:text-[17px] @sm:text-[19px] line-clamp-4 [text-wrap:balance]">
              {video.title}
            </p>
            <span className="text-[11px] @xs:text-xs font-medium text-white/90 truncate">
              @{video.creator_handle}{duration ? ` · ${duration}` : ''}
            </span>
          </div>

          {/* A phone-shaped tile: the stories are vertical videos. */}
          <span
            aria-hidden
            className="absolute right-3.5 @xs:right-4 top-1/2 -translate-y-1/2 h-[66%] aspect-[9/16] rounded-[12px] border-2 border-white/40 flex items-center justify-center"
            style={{ backgroundImage: 'linear-gradient(160deg, rgba(255,255,255,0.28), rgba(0,0,0,0.35))' }}
          >
            <span
              className="w-9 h-9 @xs:w-10 @xs:h-10 rounded-full bg-white/90 flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110"
              style={{ color: palette.to }}
            >
              <Play size={16} className="ml-0.5" fill="currentColor" />
            </span>
          </span>
        </div>
      )}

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
