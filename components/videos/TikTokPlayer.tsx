'use client'
import { useEffect, useRef, useState } from 'react'
import { MuteIcon, PlayIcon } from '@/components/icons'
import { formatDuration, TOPIC_PALETTE, tiktokPlayerUrl, type StoryTopic } from '@/lib/videos'

interface TikTokPlayerProps {
  tiktokId: string
  title: string
  handle: string
  thumbnailUrl?: string | null
  durationSeconds?: number | null
  /** Picks the poster colours when there is no uploaded image. */
  topic?: StoryTopic
  /** Print the title on the fallback poster (off where the title is the heading right above). */
  showTitle?: boolean
  /**
   * Start the video as soon as the page opens, when the visitor got here by
   * clicking on the site (a story card). For a story's own page, where the
   * video is the point. Visitors who land on the page directly get the poster.
   */
  autoPlay?: boolean
}

const TIKTOK_ORIGIN = 'https://www.tiktok.com'

type PlayerMessage = {
  'x-tiktok-player'?: boolean
  type?: string
  value?: unknown
}

/**
 * TikTok embed with a click-to-play poster, or autoplay on a story page.
 *
 * TikTok's player pulls in megabytes of script per iframe, so lists ship a
 * plain poster button and only mount the iframe once the visitor asks for the
 * video. A guide with three videos then costs nothing until one is played.
 *
 * Autoplay on a story page needs the visitor to have clicked or tapped on the
 * site already: arriving from a story card (a client-side navigation, so that
 * activation carries over). Only then can the video start with sound. A visitor
 * who lands on the page directly (from a search or a shared link) gets the
 * poster instead: one press plays the video with sound, which beats a muted
 * video plus a "Tap for sound" press, and the page does not pull in TikTok's
 * ~9 MB of script and video for visitors and crawlers who never press play.
 *
 * Sound: TikTok's player always starts an autoplayed video muted. Once it is
 * playing we ask it to unmute; browsers allow that after a click or tap on the
 * page, and the iframe is delegated autoplay through `allow`. If a browser
 * still refuses and pauses the video when it is unmuted, it goes back to
 * playing muted with a "Tap for sound" button over it.
 */
export function TikTokPlayer({ tiktokId, title, handle, thumbnailUrl, durationSeconds, topic, showTitle = true, autoPlay = false }: TikTokPlayerProps) {
  const [playing, setPlaying] = useState(false)
  // null until the player reports, so the button never flashes before it is known.
  const [muted, setMuted] = useState<boolean | null>(null)
  const iframeRef = useRef<HTMLIFrameElement>(null)
  const duration = formatDuration(durationSeconds)
  const palette = TOPIC_PALETTE[topic ?? 'housing']

  // Autoplay only for a visitor who has interacted with the site. A browser-only
  // fact, read once after mount: the server and hydration render the poster.
  useEffect(() => {
    if (autoPlay && navigator.userActivation?.hasBeenActive) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time read of a browser-only value
      setPlaying(true)
    }
  }, [autoPlay])

  useEffect(() => {
    if (!playing) return
    const frame = iframeRef.current
    const send = (type: string) =>
      frame?.contentWindow?.postMessage({ type, value: null, 'x-tiktok-player': true }, TIKTOK_ORIGIN)

    // Whether the visitor has clicked or tapped on this page yet; browsers allow sound only then.
    const soundAllowed = Boolean(navigator.userActivation?.hasBeenActive)
    let triedSound = false
    let unmutedAt = 0
    let fellBack = false

    // The browser blocked sound after all: keep the video going, muted.
    const playMuted = () => {
      if (fellBack) return
      fellBack = true
      send('mute')
      send('play')
      setMuted(true)
    }

    const onMessage = (event: MessageEvent) => {
      if (event.origin !== TIKTOK_ORIGIN || event.source !== frame?.contentWindow) return
      let data: PlayerMessage
      try {
        data = typeof event.data === 'string' ? JSON.parse(event.data) : event.data
      } catch {
        return
      }
      if (!data?.['x-tiktok-player']) return

      // Unmute once the video is actually playing: the player mutes itself as
      // autoplay starts, so an unMute sent at onPlayerReady is undone. A
      // time update counts too, in case playback began before hydration.
      const isPlaying = (data.type === 'onStateChange' && data.value === 1) || data.type === 'onCurrentTime'
      if (isPlaying && !triedSound) {
        triedSound = true
        if (soundAllowed) {
          unmutedAt = Date.now()
          send('unMute')
        } else {
          setMuted(true)
        }
      }

      switch (data.type) {
        case 'onMute':
          // Ignore the player's own mute at autoplay start when we are about to unmute.
          if (data.value && soundAllowed && !triedSound) break
          setMuted(Boolean(data.value))
          break
        case 'onStateChange':
          // 2 = paused. Right after our unmute, that is the browser's doing, not the visitor's.
          if (data.value === 2 && unmutedAt && Date.now() - unmutedAt < 2500) playMuted()
          break
        case 'onPlayerError': {
          const error = data.value as { errorType?: string } | undefined
          if (error?.errorType === 'AUTOPLAY_ERROR') playMuted()
          break
        }
      }
    }

    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [playing])

  function unmute() {
    iframeRef.current?.contentWindow?.postMessage({ type: 'unMute', value: null, 'x-tiktok-player': true }, TIKTOK_ORIGIN)
  }

  return (
    <div className="relative w-full aspect-[9/16] rounded-2xl overflow-hidden bg-[#0A3A5C] shadow-[0_10px_30px_-18px_rgba(10,58,92,0.6)]">
      {playing ? (
        <>
          {/* Shows through until TikTok paints its first frame. */}
          <span
            aria-hidden
            className="absolute inset-0"
            style={{ backgroundImage: `linear-gradient(135deg, ${palette.from}, ${palette.via} 55%, ${palette.to})` }}
          />
          <iframe
            ref={iframeRef}
            src={tiktokPlayerUrl(tiktokId)}
            title={`${title} (TikTok video by @${handle})`}
            allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
            allowFullScreen
            className="absolute inset-0 w-full h-full border-0"
          />
          {muted && (
            <button
              type="button"
              onClick={unmute}
              className="absolute left-1/2 -translate-x-1/2 bottom-16 inline-flex items-center gap-2 whitespace-nowrap rounded-full bg-black/65 hover:bg-black/80 text-white text-sm font-semibold px-4 py-2 shadow-lg backdrop-blur-sm focus:outline-none focus-visible:ring-4 focus-visible:ring-white/50"
            >
              <MuteIcon size={16} aria-hidden />
              Tap for sound
            </button>
          )}
        </>
      ) : (
        <button
          type="button"
          onClick={() => setPlaying(true)}
          aria-label={`Play video: ${title}`}
          className="group absolute inset-0 w-full h-full text-left focus:outline-none focus-visible:ring-4 focus-visible:ring-[#1D9E75]/50"
        >
          {thumbnailUrl ? (
            // Our own upload in GCS; plain <img> because the poster sits under a
            // fixed-ratio box (no layout shift) and is lazy-loaded natively.
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={thumbnailUrl}
              alt=""
              loading="lazy"
              decoding="async"
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
          ) : (
            <span
              aria-hidden
              className="absolute inset-0"
              style={{ backgroundImage: `linear-gradient(135deg, ${palette.from}, ${palette.via} 55%, ${palette.to})` }}
            >
              <span className="absolute -top-10 -right-10 w-40 h-40 rounded-full blur-2xl opacity-40" style={{ backgroundColor: palette.glow }} />
              <span className="absolute bottom-16 -left-8 w-32 h-32 rounded-full bg-white/20 blur-2xl" />
              {showTitle && (
                <span className="absolute inset-x-5 top-6 text-white/90 text-sm font-semibold leading-snug line-clamp-4">
                  {title}
                </span>
              )}
            </span>
          )}

          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <span
            aria-hidden
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/90 text-[#0A3A5C] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110"
          >
            <PlayIcon size={26} className="ml-1" fill="currentColor" />
          </span>

          <span aria-hidden className="absolute inset-x-4 bottom-4 flex items-center justify-between gap-2 text-white text-xs font-medium">
            <span className="truncate">@{handle}</span>
            {duration && <span className="flex-none bg-black/40 rounded-full px-2 py-0.5 tabular-nums">{duration}</span>}
          </span>
        </button>
      )}
    </div>
  )
}
