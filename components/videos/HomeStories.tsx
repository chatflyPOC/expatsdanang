import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Reveal } from '@/components/Reveal'
import { getTopVideos } from '@/lib/videos-server'
import { StoryCard } from './StoryCard'

/**
 * Homepage strip of expat stories. Renders nothing until stories are published,
 * so the homepage never shows an empty section.
 */
export async function HomeStories() {
  const videos = await getTopVideos(4)
  if (videos.length === 0) return null

  return (
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-20" aria-labelledby="home-stories">
      <Reveal>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1D9E75] mb-3">Expat stories</p>
            <h2 id="home-stories" className="text-3xl font-semibold text-gray-900 leading-snug max-w-lg">
              Real experiences from people who live here
            </h2>
          </div>
          <Link
            href="/stories"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#0F6E56] hover:text-[#1D9E75] transition-colors"
          >
            See all stories <ArrowRight size={15} />
          </Link>
        </div>
      </Reveal>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {videos.map((video, i) => (
          <Reveal key={video.id} delay={(i % 4) * 80} className="h-full">
            <StoryCard video={video} headingLevel={3} />
          </Reveal>
        ))}
      </div>
    </section>
  )
}
