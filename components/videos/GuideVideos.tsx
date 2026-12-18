import Link from 'next/link'
import { ArrowRightIcon } from '@/components/icons'
import { getVideosForGuide } from '@/lib/videos-server'
import { VideoCard } from './VideoCard'

/**
 * "What expats say" strip at the end of a guide: up to three published videos
 * tagged with this guide in the admin Videos tab. Renders nothing when none
 * are tagged, so every guide can include it unconditionally.
 */
export async function GuideVideos({ guideSlug }: { guideSlug: string }) {
  const videos = await getVideosForGuide(guideSlug, 3)
  if (videos.length === 0) return null

  return (
    <section aria-labelledby="expat-videos" className="mt-12 pt-8 border-t border-[#E5E7EB]">
      <p className="text-xs font-semibold uppercase tracking-widest text-[#1D9E75] mb-2">From expats in Da Nang</p>
      <h2 id="expat-videos" className="text-2xl font-semibold text-gray-900 mb-2">What expats say about this</h2>
      <p className="text-gray-600 mb-6 max-w-2xl">
        Short videos from people living here, summarised so you can get the point before you press play.
      </p>
      <div className="space-y-5">
        {videos.map((video) => (
          <VideoCard key={video.id} video={video} headingLevel={3} currentGuideSlug={guideSlug} />
        ))}
      </div>
      <Link
        href="/stories"
        className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#0F6E56] hover:underline"
      >
        See all expat stories <ArrowRightIcon size={14} />
      </Link>
    </section>
  )
}
