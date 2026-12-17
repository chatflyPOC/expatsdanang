import { ImageResponse } from 'next/og'
import { formatDuration, primaryTopic, TOPIC_PALETTE, topicLabel } from '@/lib/videos'
import { getPublishedVideoBySlug } from '@/lib/videos-server'

/**
 * A 1200×630 thumbnail for each story: the Open Graph image, the VideoObject
 * `thumbnailUrl` and the video sitemap's `thumbnail_loc`.
 *
 * It is drawn from our own data (title, topic, creator handle) rather than
 * copied from TikTok. TikTok's cover URLs are signed and expire within days, so
 * they cannot be referenced, and keeping a copy of a creator's frame is not ours
 * to do. A title card in the site's colours is ours.
 *
 * Callers link to it with `?v=<updated_at>` (see storyThumbnailPath), so the
 * long cache below never serves a picture of an old title.
 */

const WIDTH = 1200
const HEIGHT = 630

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const video = await getPublishedVideoBySlug(slug)
  if (!video) return new Response('Not found', { status: 404 })

  const topic = primaryTopic(video)
  const palette = TOPIC_PALETTE[topic]
  const duration = formatDuration(video.duration_seconds)
  const titleSize = video.title.length > 70 ? 50 : video.title.length > 48 ? 58 : 66

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          position: 'relative',
          backgroundImage: `linear-gradient(135deg, ${palette.from} 0%, ${palette.via} 55%, ${palette.to} 100%)`,
          color: 'white',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            position: 'absolute', top: -160, right: 120, width: 520, height: 520, borderRadius: 9999,
            backgroundImage: `radial-gradient(circle, ${palette.glow}55 0%, ${palette.glow}00 70%)`,
          }}
        />
        <div
          style={{
            position: 'absolute', bottom: -220, left: -120, width: 560, height: 560, borderRadius: 9999,
            backgroundImage: 'radial-gradient(circle, #ffffff22 0%, #ffffff00 70%)',
          }}
        />

        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flex: 1, padding: '64px 0 60px 72px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ display: 'flex', fontSize: 24, fontWeight: 700, letterSpacing: 4, textTransform: 'uppercase', opacity: 0.9 }}>
              Expat stories · Da Nang
            </div>
            <div
              style={{
                display: 'flex', fontSize: 22, fontWeight: 600, padding: '6px 18px', borderRadius: 9999,
                backgroundColor: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.35)',
              }}
            >
              {topicLabel(topic)}
            </div>
          </div>

          <div style={{ display: 'flex', fontSize: titleSize, fontWeight: 700, lineHeight: 1.12, letterSpacing: -1, maxWidth: 760 }}>
            {video.title}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', maxWidth: 760, fontSize: 26 }}>
            <div style={{ display: 'flex', opacity: 0.92 }}>
              {`Video by @${video.creator_handle}${duration ? ` · ${duration}` : ''}`}
            </div>
            <div style={{ display: 'flex', fontWeight: 700, opacity: 0.92 }}>expatsdanang.com</div>
          </div>
        </div>

        {/* A phone-shaped tile: the stories are vertical videos. */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: 340, paddingRight: 72 }}>
          <div
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'center', width: 250, height: 444, borderRadius: 36,
              backgroundImage: `linear-gradient(160deg, rgba(255,255,255,0.28) 0%, rgba(0,0,0,0.35) 100%)`,
              border: '2px solid rgba(255,255,255,0.4)',
            }}
          >
            <div
              style={{
                display: 'flex', alignItems: 'center', justifyContent: 'center', width: 112, height: 112, borderRadius: 9999,
                backgroundColor: 'rgba(255,255,255,0.92)',
              }}
            >
              <svg width="40" height="46" viewBox="0 0 40 46" style={{ marginLeft: 8 }}>
                <path d="M0 0 L40 23 L0 46 Z" fill={palette.to} />
              </svg>
            </div>
          </div>
        </div>
      </div>
    ),
    {
      width: WIDTH,
      height: HEIGHT,
      headers: {
        // Versioned URLs (?v=updated_at), so a year at the CDN is safe.
        'Cache-Control': 'public, max-age=86400, s-maxage=31536000, immutable',
      },
    }
  )
}
