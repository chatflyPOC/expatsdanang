import Link from 'next/link'
import { clsx } from 'clsx'
import { ArrowRightIcon, CheckIcon, ExternalIcon, PinIcon } from '@/components/icons'
import { CATEGORY_COLORS, getGuide } from '@/lib/guides'
import { formatDuration, primaryTopic, storyPath, tiktokProfileUrl, type PublicVideo } from '@/lib/videos'
import { TikTokPlayer } from './TikTokPlayer'

interface VideoCardProps {
  video: PublicVideo
  /** h2 on /stories, h3 inside a guide (under the section's own h2). */
  headingLevel?: 2 | 3
  /** The guide this card is shown in, so it does not link back to itself. */
  currentGuideSlug?: string
  showCategory?: boolean
  /** Player above the text at every width (the narrow admin preview). */
  stacked?: boolean
}

/**
 * One video with our summary beside it.
 *
 * Read first, watch second: on a phone the summary comes before the player, so
 * a visitor gets the point in a few seconds and plays the video only if they
 * want more. The summary is plain server-rendered text, which is also the only
 * part of the card a search engine can read.
 */
export function VideoCard({
  video, headingLevel = 2, currentGuideSlug, showCategory = false, stacked = false,
}: VideoCardProps) {
  const Heading = headingLevel === 2 ? 'h2' : 'h3'
  const duration = formatDuration(video.duration_seconds)
  const guide = video.guide_slugs
    .filter((slug) => slug !== currentGuideSlug)
    .map((slug) => getGuide(slug))
    .find((g) => !!g)

  return (
    <article
      id={video.slug}
      className={clsx(
        'scroll-mt-28 bg-white border border-[#E5E7EB] rounded-2xl p-5 sm:p-6 grid gap-6',
        !stacked && 'md:grid-cols-[220px_minmax(0,1fr)] md:items-start'
      )}
    >
      <div className={clsx('order-2 w-full mx-auto', stacked ? 'max-w-[200px]' : 'max-w-[260px] md:order-1 md:mx-0')}>
        <TikTokPlayer
          tiktokId={video.tiktok_id}
          title={video.title}
          handle={video.creator_handle}
          thumbnailUrl={video.thumbnail_url}
          durationSeconds={video.duration_seconds}
          topic={primaryTopic(video)}
        />
        <a
          href={video.tiktok_url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex items-center justify-center gap-1.5 text-xs text-gray-500 hover:text-[#0F6E56]"
        >
          Watch on TikTok <ExternalIcon size={12} />
        </a>
      </div>

      <div className={clsx('order-1 min-w-0', !stacked && 'md:order-2')}>
        <div className="flex flex-wrap items-center gap-2 mb-3">
          {showCategory && (
            <span className={`text-[11px] font-medium px-2.5 py-1 rounded-full ${CATEGORY_COLORS[video.category]}`}>
              {video.category}
            </span>
          )}
          {video.hashtags.length > 0 && (
            <ul className="flex flex-wrap gap-1.5" aria-label="Hashtags">
              {video.hashtags.map((tag) => (
                <li key={tag} className="text-[11px] font-medium text-[#0F6E56] bg-[#E1F5EE] rounded-full px-2.5 py-1">
                  {tag}
                </li>
              ))}
            </ul>
          )}
        </div>

        <Heading className="text-lg sm:text-xl font-semibold text-gray-900 leading-snug">
          <Link href={storyPath(video.slug)} className="hover:text-[#0F6E56]">{video.title}</Link>
        </Heading>

        <p className="mt-1.5 text-sm text-gray-500">
          Video by{' '}
          <a
            href={tiktokProfileUrl(video.creator_handle)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-gray-700 hover:text-[#0F6E56]"
          >
            {video.creator_name ? `${video.creator_name} (@${video.creator_handle})` : `@${video.creator_handle}`}
          </a>
          {duration && <span> · {duration}</span>}
        </p>

        {video.bullets.length > 0 && (
          <ul className="mt-4 space-y-2.5">
            {video.bullets.map((point, i) => (
              <li key={i} className="flex items-start gap-2.5 text-[15px] text-gray-700 leading-relaxed">
                <span className="mt-1 w-4 h-4 rounded-full bg-[#1D9E75] text-white flex items-center justify-center flex-none">
                  <CheckIcon size={10} strokeWidth={3} />
                </span>
                <span>{point}</span>
              </li>
            ))}
          </ul>
        )}

        {video.our_note && (
          <div className="mt-5 bg-[#f0fdf9] border border-[#1D9E75]/20 rounded-xl px-4 py-3">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1D9E75] mb-1">Our take</p>
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-line">{video.our_note}</p>
          </div>
        )}

        {(guide || video.place) && (
          <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm">
            {guide && (
              <Link href={`/guides/${guide.slug}`} className="inline-flex items-center gap-1.5 font-medium text-[#0F6E56] hover:underline">
                Read the guide: {guide.title} <ArrowRightIcon size={14} />
              </Link>
            )}
            {video.place && (
              <Link href={video.place.href} className="inline-flex items-center gap-1.5 font-medium text-[#0F6E56] hover:underline">
                <PinIcon size={14} /> {video.place.name}
              </Link>
            )}
          </div>
        )}
      </div>
    </article>
  )
}
