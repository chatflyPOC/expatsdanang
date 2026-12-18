import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ArrowRightIcon, CheckIcon, ChevronRightIcon, ExternalIcon, PinIcon } from '@/components/icons'
import { JsonLd } from '@/components/JsonLd'
import { StoryCard } from '@/components/videos/StoryCard'
import { TikTokPlayer } from '@/components/videos/TikTokPlayer'
import { getGuide, type GuideMeta } from '@/lib/guides'
import { absoluteUrl, breadcrumbLd, pageMetadata, SITE } from '@/lib/seo'
import {
  formatDuration, formatPostedDate, isoDuration, primaryTopic, storyPath, storyThumbnailPath,
  tiktokEmbedUrl, tiktokProfileUrl, topicLabel, type PublicVideo,
} from '@/lib/videos'
import { getPublishedVideoBySlug, getPublishedVideos, getRelatedVideos } from '@/lib/videos-server'

// Hourly, plus on-demand revalidation from the admin Expat Stories tab.
export const revalidate = 3600

/** Prerender every published story; stories published later render on first visit. */
export async function generateStaticParams() {
  const videos = await getPublishedVideos()
  return videos.map((v) => ({ slug: v.slug }))
}

/** The meta description: the summary's opening points, cut at a word near 155 characters. */
function metaDescription(video: PublicVideo): string {
  const text = video.bullets.join(' ') || video.title
  if (text.length <= 155) return text
  const cut = text.slice(0, 152)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const video = await getPublishedVideoBySlug(slug)
  if (!video) return { title: 'Story not found', robots: { index: false, follow: true } }

  const base = pageMetadata({
    title: video.title,
    description: metaDescription(video),
    path: storyPath(video.slug),
    keywords: [...video.hashtags.map((t) => t.replace(/^#/, '')), 'Da Nang expat story'],
  })
  const image = { url: storyThumbnailPath(video), width: 1200, height: 630, alt: video.title }
  return {
    ...base,
    openGraph: { ...base.openGraph, type: 'video.other', images: [image] },
    twitter: { ...base.twitter, images: [image.url] },
  }
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const video = await getPublishedVideoBySlug(slug)
  if (!video) notFound()

  const related = await getRelatedVideos(video, 3)
  const guides = video.guide_slugs.map((s) => getGuide(s)).filter((g): g is GuideMeta => !!g)
  const pageUrl = absoluteUrl(storyPath(video.slug))
  const duration = formatDuration(video.duration_seconds)
  const posted = formatPostedDate(video.posted_at)
  const topic = primaryTopic(video)
  const creator = video.creator_name ? `${video.creator_name} (@${video.creator_handle})` : `@${video.creator_handle}`

  return (
    <>
      <JsonLd
        data={[
          {
            '@type': 'VideoObject',
            '@id': `${pageUrl}#video`,
            name: video.title,
            description: video.bullets.join(' ') || video.title,
            thumbnailUrl: [absoluteUrl(storyThumbnailPath(video))],
            uploadDate: video.posted_at ? `${video.posted_at}T00:00:00+07:00` : video.created_at,
            ...(isoDuration(video.duration_seconds) ? { duration: isoDuration(video.duration_seconds) } : {}),
            embedUrl: tiktokEmbedUrl(video.tiktok_id),
            url: pageUrl,
            keywords: video.hashtags.map((t) => t.replace(/^#/, '')).join(', '),
            creator: {
              '@type': 'Person',
              name: video.creator_name || `@${video.creator_handle}`,
              url: tiktokProfileUrl(video.creator_handle),
            },
          },
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Expat Stories', path: '/stories' },
            { name: video.title, path: storyPath(video.slug) },
          ]),
        ]}
      />

      <div className="max-w-[1100px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <nav aria-label="Breadcrumb" className="mb-8 text-sm text-gray-500">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li><Link href="/" className="hover:text-[#0F6E56]">Home</Link></li>
            <li aria-hidden><ChevronRightIcon size={14} /></li>
            <li><Link href="/stories" className="hover:text-[#0F6E56]">Expat Stories</Link></li>
            <li aria-hidden><ChevronRightIcon size={14} /></li>
            <li aria-current="page" className="text-gray-700 truncate max-w-[16rem] sm:max-w-md">{video.title}</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[340px_minmax(0,1fr)] lg:gap-x-14 lg:items-start">
          <header className="lg:col-start-2 lg:row-start-1">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              <Link
                href="/stories"
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-[#0A3A5C] text-white hover:bg-[#0F6E56]"
              >
                {topicLabel(topic)}
              </Link>
              {video.hashtags.length > 0 && (
                <ul className="flex flex-wrap gap-1.5" aria-label="Hashtags">
                  {video.hashtags.map((tag) => (
                    <li key={tag} className="text-[11px] font-medium text-[#0F6E56] bg-[#E1F5EE] rounded-full px-2.5 py-1">{tag}</li>
                  ))}
                </ul>
              )}
            </div>
            <h1 className="text-3xl sm:text-4xl font-semibold text-gray-900 leading-tight">{video.title}</h1>
            <p className="mt-3 text-sm text-gray-500">
              Video by{' '}
              <a
                href={tiktokProfileUrl(video.creator_handle)}
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-gray-700 hover:text-[#0F6E56]"
              >
                {creator}
              </a>
              {duration && <span> · {duration}</span>}
              {posted && <span> · Posted {posted}</span>}
            </p>
          </header>

          {/* Near the top on a phone too: the video is what this page is about. */}
          <div className="w-full max-w-[260px] sm:max-w-[300px] lg:max-w-[340px] mx-auto lg:mx-0 lg:col-start-1 lg:row-start-1 lg:row-span-2 lg:sticky lg:top-28">
            <TikTokPlayer
              // A new player per story: moving between stories is a client-side navigation.
              key={video.tiktok_id}
              tiktokId={video.tiktok_id}
              title={video.title}
              handle={video.creator_handle}
              thumbnailUrl={video.thumbnail_url}
              durationSeconds={video.duration_seconds}
              topic={topic}
              showTitle={false}
              autoPlay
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

          <div className="lg:col-start-2 lg:row-start-2 min-w-0">
            {video.bullets.length > 0 && (
              <section aria-labelledby="what-they-share">
                <h2 id="what-they-share" className="text-lg font-semibold text-gray-900 mb-4">What they share</h2>
                <ul className="space-y-3">
                  {video.bullets.map((point, i) => (
                    <li key={i} className="flex items-start gap-3 text-[16px] text-gray-700 leading-relaxed">
                      <span className="mt-1 w-5 h-5 rounded-full bg-[#1D9E75] text-white flex items-center justify-center flex-none">
                        <CheckIcon size={12} strokeWidth={3} />
                      </span>
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {video.our_note && (
              <div className="mt-7 bg-[#f0fdf9] border border-[#1D9E75]/20 rounded-xl px-5 py-4">
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#1D9E75] mb-1">Our take</p>
                <p className="text-[15px] text-gray-700 leading-relaxed whitespace-pre-line">{video.our_note}</p>
              </div>
            )}

            {(guides.length > 0 || video.place) && (
              <section aria-labelledby="go-further" className="mt-9">
                <h2 id="go-further" className="text-lg font-semibold text-gray-900 mb-3">Go further</h2>
                <ul className="grid gap-3">
                  {guides.map((g) => (
                    <li key={g.slug}>
                      <Link
                        href={`/guides/${g.slug}`}
                        className="group flex items-start justify-between gap-4 border border-[#E5E7EB] rounded-xl px-4 py-3 hover:border-[#1D9E75]"
                      >
                        <span>
                          <span className="block text-xs font-medium text-gray-500 mb-0.5">Guide</span>
                          <span className="block font-medium text-gray-900 group-hover:text-[#0F6E56]">{g.title}</span>
                        </span>
                        <ArrowRightIcon size={16} className="mt-5 flex-none text-gray-400 group-hover:text-[#0F6E56]" />
                      </Link>
                    </li>
                  ))}
                  {video.place && (
                    <li>
                      <Link
                        href={video.place.href}
                        className="group flex items-center gap-2 border border-[#E5E7EB] rounded-xl px-4 py-3 font-medium text-gray-900 hover:border-[#1D9E75] hover:text-[#0F6E56]"
                      >
                        <PinIcon size={16} className="text-[#1D9E75]" /> {video.place.name}
                      </Link>
                    </li>
                  )}
                </ul>
              </section>
            )}

            <div className="mt-9 border-t border-[#E5E7EB] pt-6 text-sm text-gray-500 leading-relaxed">
              {`The video belongs to ${creator} and plays through TikTok's official embed. The summary is written by ${SITE.name} from what the video says. Made this video and want it removed, or spotted a mistake? Email `}
              <a href={`mailto:${SITE.email}`} className="text-[#0F6E56] underline">{SITE.email}</a>.
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section aria-labelledby="more-stories" className="mt-16">
            <div className="flex items-end justify-between gap-4 mb-6">
              <h2 id="more-stories" className="text-2xl font-semibold text-gray-900">More expat stories</h2>
              <Link href="/stories" className="text-sm font-medium text-[#0F6E56] hover:underline inline-flex items-center gap-1">
                See all <ArrowRightIcon size={14} />
              </Link>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((v) => <StoryCard key={v.id} video={v} headingLevel={3} />)}
            </div>
          </section>
        )}
      </div>
    </>
  )
}
