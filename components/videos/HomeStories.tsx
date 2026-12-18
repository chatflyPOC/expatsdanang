import Link from 'next/link'
import { ArrowRightIcon } from '@/components/icons'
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
    <section className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24" aria-labelledby="home-stories">
      <Reveal>
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-[#1D9E75] mb-3">Expat stories</p>
            <h2 id="home-stories" className="font-display text-[28px] sm:text-[40px] font-bold tracking-[-0.02em] leading-[1.08] text-[#0E1E2B] max-w-lg">
              Real experiences from people who live here
            </h2>
          </div>
          <Link
            href="/stories"
            className="inline-flex items-center gap-2 text-sm font-medium text-[#0F6E56] hover:text-[#1D9E75] transition-colors"
          >
            See all stories <ArrowRightIcon size={16} />
          </Link>
        </div>
      </Reveal>

      {/* Phones: a swipe row with the next story peeking in; a grid from 640px.
          No scroll-reveal on the cards: in a sideways row they would sit
          invisible until swiped into view. */}
      <ul className="-mx-4 px-4 sm:mx-0 sm:px-0 flex sm:grid sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 overflow-x-auto sm:overflow-visible snap-x snap-mandatory scroll-px-4 no-scrollbar">
        {videos.map((video) => (
          <li key={video.id} className="w-[64%] shrink-0 snap-start sm:w-auto h-full">
            <StoryCard video={video} headingLevel={3} />
          </li>
        ))}
      </ul>
    </section>
  )
}
