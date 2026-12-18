import Link from 'next/link'
import type { Metadata } from 'next'
import { StoryIcon } from '@/components/icons'
import { JsonLd } from '@/components/JsonLd'
import { StoryCard } from '@/components/videos/StoryCard'
import { VideosBrowser } from '@/components/videos/VideosBrowser'
import { absoluteUrl, breadcrumbLd, pageMetadata, SITE } from '@/lib/seo'
import { STORY_TOPICS, storyPath, storyTopics } from '@/lib/videos'
import { getPublishedVideos } from '@/lib/videos-server'

// Hourly, plus on-demand revalidation from the admin Videos tab.
export const revalidate = 3600

const TITLE = 'Expat Stories from Da Nang: Real Experiences & Tips'
const DESCRIPTION =
  'Real experiences and tips from expats living in Da Nang — healthcare, housing, visas, getting around and daily life — shared in their own videos and summarised in a few bullet points.'

export async function generateMetadata(): Promise<Metadata> {
  const videos = await getPublishedVideos()
  return {
    ...pageMetadata({
      title: TITLE,
      description: DESCRIPTION,
      path: '/stories',
      keywords: ['Da Nang expat stories', 'expat experiences Da Nang', 'living in Da Nang', 'Da Nang expat tips', 'Da Nang expat videos'],
    }),
    // An empty listing page is thin content; keep it out of the index until
    // the first video is published (the sitemap leaves it out too).
    ...(videos.length === 0 ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function VideosPage() {
  const videos = await getPublishedVideos()
  const topicsByVideo = new Map(videos.map((v) => [v.id, storyTopics(v)]))
  const topics = STORY_TOPICS.filter((t) => videos.some((v) => topicsByVideo.get(v.id)!.includes(t.id)))
  const pageUrl = absoluteUrl('/stories')

  return (
    <>
      <JsonLd
        data={[
          {
            '@type': 'CollectionPage',
            '@id': `${pageUrl}#page`,
            url: pageUrl,
            name: TITLE,
            description: DESCRIPTION,
            inLanguage: 'en',
            isPartOf: { '@id': `${SITE.url}/#website` },
          },
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Expat Stories', path: '/stories' },
          ]),
          ...(videos.length > 0
            ? [{
                '@type': 'ItemList',
                itemListElement: videos.map((v, i) => ({
                  '@type': 'ListItem',
                  position: i + 1,
                  name: v.title,
                  url: absoluteUrl(storyPath(v.slug)),
                })),
              }]
            : []),
        ]}
      />

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="mb-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#1D9E75] mb-3">Expat stories</p>
          <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900 mb-4 leading-tight">
            Real experiences from expats in Da Nang
          </h1>
          <p className="text-gray-600 max-w-2xl leading-relaxed">
            Expats who live here share what they have learned: what they pay, where they live, where they go to
            the doctor, how they made friends. Each story is a short video from TikTok&apos;s #ExpatsDaNang, and we
            sum it up in a few bullet points so you get the lessons in seconds and press play when you want the
            full story. Where we have written a guide on the topic, we link to it.
          </p>
        </div>

        {videos.length > 0 ? (
          <VideosBrowser
            topics={topics}
            items={videos.map((video) => ({
              id: video.id,
              topics: topicsByVideo.get(video.id)!,
              card: <StoryCard video={video} headingLevel={2} />,
            }))}
          />
        ) : (
          <div className="border border-dashed border-[#D1D5DB] rounded-2xl py-16 px-6 text-center">
            <StoryIcon size={32} className="mx-auto text-gray-300 mb-3" />
            <p className="font-medium text-gray-700">The first stories are on their way.</p>
            <p className="text-sm text-gray-500 mt-1">
              In the meantime, our <Link href="/guides" className="text-[#0F6E56] underline">guides</Link> cover
              the same ground in writing.
            </p>
          </div>
        )}

        <div className="mt-14 grid gap-4 sm:grid-cols-2">
          <div className="bg-[#f0fdf9] border border-[#E1F5EE] rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Have a Da Nang story to share?</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Post it on TikTok with <strong>#ExpatsDaNang</strong>. We pick the most useful ones, summarise them
              here and credit you by name, with a link to your profile.
            </p>
          </div>
          <div className="border border-[#E5E7EB] rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">About these stories</h2>
            <p className="text-sm text-gray-600 leading-relaxed">
              Each video belongs to its creator and plays through TikTok&apos;s official embed. The summaries are
              ours. If you made one of these videos and would like it removed, email{' '}
              <a href={`mailto:${SITE.email}`} className="text-[#0F6E56] underline">{SITE.email}</a>.
            </p>
          </div>
        </div>
      </div>
    </>
  )
}
