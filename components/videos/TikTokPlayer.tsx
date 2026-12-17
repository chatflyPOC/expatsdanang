'use client'
import { useState } from 'react'
import { Play } from 'lucide-react'
import { formatDuration, tiktokPlayerUrl } from '@/lib/videos'

interface TikTokPlayerProps {
  tiktokId: string
  title: string
  handle: string
  thumbnailUrl?: string | null
  durationSeconds?: number | null
}

/**
 * Click-to-play TikTok embed.
 *
 * TikTok's player pulls in megabytes of script per iframe, so the page ships a
 * plain poster button and only mounts the iframe once the visitor asks for the
 * video. A guide with three videos then costs nothing until one is played,
 * which is what keeps the guides' load performance where it is.
 */
export function TikTokPlayer({ tiktokId, title, handle, thumbnailUrl, durationSeconds }: TikTokPlayerProps) {
  const [playing, setPlaying] = useState(false)
  const duration = formatDuration(durationSeconds)

  return (
    <div className="relative w-full aspect-[9/16] rounded-2xl overflow-hidden bg-[#0A3A5C] shadow-[0_10px_30px_-18px_rgba(10,58,92,0.6)]">
      {playing ? (
        <iframe
          src={tiktokPlayerUrl(tiktokId)}
          title={`${title} (TikTok video by @${handle})`}
          allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
          allowFullScreen
          className="absolute inset-0 w-full h-full border-0"
        />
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
            <span aria-hidden className="absolute inset-0 bg-gradient-to-br from-[#1D9E75] via-[#0F6E56] to-[#0A3A5C]">
              <span className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-[#1AA5D8]/30 blur-2xl" />
              <span className="absolute bottom-16 -left-8 w-32 h-32 rounded-full bg-[#F5A623]/25 blur-2xl" />
              <span className="absolute inset-x-5 top-6 text-white/90 text-sm font-semibold leading-snug line-clamp-4">
                {title}
              </span>
            </span>
          )}

          <span aria-hidden className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

          <span
            aria-hidden
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full bg-white/90 text-[#0A3A5C] flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-110"
          >
            <Play size={26} className="ml-1" fill="currentColor" />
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
