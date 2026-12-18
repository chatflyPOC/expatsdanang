'use client'
import { useState, useEffect, useCallback } from 'react'
import { ChevronLeftIcon, ChevronRightIcon, CloseIcon, ExpandIcon, PhotoIcon, PlayIcon } from '@/components/icons'

interface Props {
  images: string[]
  videoUrl?: string | null
  alt: string
}

interface DesktopLayout {
  columns: string
  rows: string
  height: string
  /** Grid placement for each tile, in photo order; its length is how many tiles show. */
  tiles: string[]
}

/**
 * The desktop grid for a given number of photos. The old grid always had five
 * cells, so a listing with fewer photos showed grey boxes where they would be.
 *
 *   1 → one wide photo           2 → two side by side
 *   3 → large + two stacked      4 → large + one wide over two small
 *   5+ → large + four, the last showing "+N" for the rest
 */
function desktopLayout(count: number): DesktopLayout {
  switch (count) {
    case 0:
    case 1:
      return { columns: '1fr', rows: '1fr', height: '461px', tiles: [''] }
    case 2:
      return { columns: '1fr 1fr', rows: '1fr', height: '420px', tiles: ['', ''] }
    case 3:
      return {
        columns: '2fr 1fr', rows: '1fr 1fr', height: '461px',
        tiles: ['row-span-2', '', ''],
      }
    case 4:
      return {
        columns: '2fr 1fr 1fr', rows: '1fr 1fr', height: '461px',
        tiles: ['row-span-2', 'col-span-2', '', ''],
      }
    default:
      return {
        columns: '2fr 1fr 1fr', rows: '1fr 1fr', height: '461px',
        tiles: ['row-span-2', '', '', '', ''],
      }
  }
}

export function ImageGallery({ images, videoUrl, alt }: Props) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [current, setCurrent] = useState(0)

  const all = images.length ? images : []
  const layout = desktopLayout(all.length)
  const shown = all.slice(0, layout.tiles.length)
  // Photos beyond the grid, counted on the last tile ("+3" = this one and 2 more).
  const hidden = all.length - shown.length

  const openAt = (i: number) => { setCurrent(i); setLightboxOpen(true) }
  const count = all.length
  const prev = useCallback(() => setCurrent(c => (c - 1 + count) % count), [count])
  const next = useCallback(() => setCurrent(c => (c + 1) % count), [count])

  useEffect(() => {
    if (!lightboxOpen) return
    const h = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev()
      if (e.key === 'ArrowRight') next()
      if (e.key === 'Escape') setLightboxOpen(false)
    }
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [lightboxOpen, prev, next])

  // Body scroll lock when lightbox open
  useEffect(() => {
    document.body.style.overflow = lightboxOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [lightboxOpen])

  if (!all.length) {
    return (
      <div className="h-72 rounded-xl bg-gray-100 flex items-center justify-center border border-[#E5E7EB]">
        <PhotoIcon size={40} className="text-gray-300" />
      </div>
    )
  }

  return (
    <>
      {/* ── Desktop grid ── */}
      {/* One tile per photo, arranged for how many there are: never an empty cell. */}
      <div className="hidden sm:grid gap-1 rounded-xl overflow-hidden" style={{
        gridTemplateColumns: layout.columns,
        gridTemplateRows: layout.rows,
        height: layout.height,
      }}>
        {shown.map((src, i) => {
          const isMain = i === 0
          const showOverlay = i === shown.length - 1 && hidden > 0
          return (
            <div
              key={i}
              className={`relative overflow-hidden cursor-pointer group ${layout.tiles[i]}`}
              onClick={() => openAt(i)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={isMain ? alt : ''} className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-500" />
              {isMain && videoUrl && (
                <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-black/65 text-white text-xs font-bold px-2 py-1 rounded-md">
                  <PlayIcon size={12} filled /> Video tour
                </div>
              )}
              {isMain && all.length > 1 && (
                <div className="absolute bottom-3 left-3 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="flex items-center gap-1.5 bg-black/55 text-white text-xs px-2.5 py-1.5 rounded-lg backdrop-blur-sm">
                    <ExpandIcon size={12} /> View all {all.length} photos
                  </span>
                </div>
              )}
              {showOverlay && (
                <div className="absolute inset-0 bg-black/55 flex items-center justify-center backdrop-blur-[1px]">
                  <span className="text-white font-bold text-2xl">+{hidden + 1}</span>
                </div>
              )}
            </div>
          )
        })}
      </div>

      {/* ── Mobile carousel ── */}
      <div className="sm:hidden relative h-64 rounded-xl overflow-hidden bg-gray-100">
        <div
          className="flex h-full transition-transform duration-300 ease-out"
          style={{ transform: `translateX(-${current * 100}%)`, width: `${all.length * 100}%` }}
        >
          {all.map((src, i) => (
            <div key={i} className="flex-none h-full" style={{ width: `${100 / all.length}%` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={i === 0 ? alt : ''} className="w-full h-full object-cover" onClick={() => openAt(i)} />
            </div>
          ))}
        </div>

        {all.length > 1 && (
          <>
            <button onClick={prev} aria-label="Previous photo" className="absolute left-1 top-1/2 -translate-y-1/2 flex size-11 items-center justify-center text-white active:scale-90 focus-visible:outline-2 focus-visible:outline-white">
              <span className="flex size-8 items-center justify-center rounded-[10px] bg-black/45"><ChevronLeftIcon size={18} /></span>
            </button>
            <button onClick={next} aria-label="Next photo" className="absolute right-1 top-1/2 -translate-y-1/2 flex size-11 items-center justify-center text-white active:scale-90 focus-visible:outline-2 focus-visible:outline-white">
              <span className="flex size-8 items-center justify-center rounded-[10px] bg-black/45"><ChevronRightIcon size={18} /></span>
            </button>
          </>
        )}
        <div className="absolute bottom-3 right-3 bg-black/55 text-white text-xs font-semibold tabular-nums px-2 py-1 rounded-md">
          {current + 1} / {all.length}
        </div>

        {/* Dots */}
        {all.length > 1 && all.length <= 8 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1">
            {all.map((_, i) => (
              <button key={i} onClick={() => setCurrent(i)}
                className={`w-1.5 h-1.5 rounded-full transition-all ${i === current ? 'bg-white w-3' : 'bg-white/50'}`} />
            ))}
          </div>
        )}
      </div>

      {/* ── Lightbox ── */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-[100] bg-black flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 flex-none">
            <span className="text-white/60 text-sm">{current + 1} / {all.length}</span>
            <button
              onClick={() => setLightboxOpen(false)}
              aria-label="Close photos"
              className="flex size-11 items-center justify-center rounded-xl text-white transition-colors hover:bg-white/10 active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <CloseIcon size={22} />
            </button>
          </div>

          {/* Image */}
          <div className="flex-1 flex items-center justify-center px-12 min-h-0 relative">
            {all.length > 1 && (
              <>
                <button onClick={prev} aria-label="Previous photo" className="absolute left-1 sm:left-3 flex size-12 items-center justify-center rounded-xl text-white/75 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white">
                  <ChevronLeftIcon size={30} />
                </button>
                <button onClick={next} aria-label="Next photo" className="absolute right-1 sm:right-3 flex size-12 items-center justify-center rounded-xl text-white/75 hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white">
                  <ChevronRightIcon size={30} />
                </button>
              </>
            )}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={all[current]}
              alt={`${alt} — ${current + 1}`}
              className="max-h-full max-w-full object-contain select-none"
            />
          </div>

          {/* Thumbnails strip */}
          {all.length > 1 && (
            <div className="flex-none pb-4 pt-2 px-4 overflow-x-auto">
              <div className="flex gap-2 justify-center">
                {all.map((src, i) => (
                  <button
                    key={i}
                    onClick={() => setCurrent(i)}
                    className={`flex-none w-14 h-10 rounded-md overflow-hidden border-2 transition-all ${
                      i === current ? 'border-white opacity-100' : 'border-transparent opacity-40 hover:opacity-70'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </>
  )
}
