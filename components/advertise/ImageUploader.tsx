'use client'
import { useRef, useState } from 'react'
import { CloseIcon, PhotoAddIcon, SpinnerIcon, StarIcon } from '@/components/icons'
import { UPLOAD_MAX_BYTES } from '@/lib/advertise'

/** Uploads one photo through the public endpoint and returns its URL. */
export async function uploadSubmissionImage(file: File): Promise<string> {
  if (file.size > UPLOAD_MAX_BYTES) throw new Error(`${file.name} is larger than 5 MB`)
  const fd = new FormData()
  fd.append('file', file)
  const res = await fetch('/api/advertise/upload', { method: 'POST', body: fd })
  const json = await res.json().catch(() => ({}))
  if (!res.ok || !json.url) throw new Error(json.error || 'Upload failed')
  return json.url as string
}

interface Props {
  value: string[]
  onChange: (urls: string[]) => void
  max: number
  /** Marks the first photo as the cover. */
  showCover?: boolean
  error?: string
}

export function ImageUploader({ value, onChange, max, showCover, error }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)

  async function handleFiles(files: FileList | null) {
    if (!files?.length) return
    setUploadError(null)
    setUploading(true)
    const urls = [...value]
    try {
      for (const file of Array.from(files).slice(0, max - urls.length)) {
        urls.push(await uploadSubmissionImage(file))
        onChange([...urls])
      }
    } catch (e) {
      setUploadError(e instanceof Error ? e.message : 'Upload failed')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  const remove = (i: number) => onChange(value.filter((_, idx) => idx !== i))
  const makeCover = (i: number) => onChange([value[i], ...value.filter((_, idx) => idx !== i)])

  return (
    <div>
      <div className="grid grid-cols-2 min-[420px]:grid-cols-3 sm:grid-cols-4 gap-3">
        {value.map((url, i) => (
          <div key={url} className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#E7E4DC] bg-[#F4F2EC]">
            {/* eslint-disable-next-line @next/next/no-img-element -- just-uploaded preview, not a page image */}
            <img src={url} alt="" className="w-full h-full object-cover" />
            {showCover && i === 0 && (
              <span className="absolute bottom-1.5 left-1.5 text-[11px] font-bold bg-[#0F6E56] text-white px-1.5 py-0.5 rounded-md">
                Cover
              </span>
            )}
            <div className="absolute top-1.5 right-1.5 flex gap-1">
              {showCover && i > 0 && (
                <button
                  type="button"
                  onClick={() => makeCover(i)}
                  title="Use as cover"
                  aria-label={`Use photo ${i + 1} as cover`}
                  className="size-8 rounded-lg bg-white/95 text-[#3E4E59] shadow-sm flex items-center justify-center transition-colors hover:text-[#0F6E56] focus-visible:outline-2 focus-visible:outline-[#0A3A5C]"
                >
                  <StarIcon size={15} />
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(i)}
                title="Remove"
                aria-label={`Remove photo ${i + 1}`}
                className="size-8 rounded-lg bg-white/95 text-[#3E4E59] shadow-sm flex items-center justify-center transition-colors hover:text-[#B42318] focus-visible:outline-2 focus-visible:outline-[#0A3A5C]"
              >
                <CloseIcon size={15} />
              </button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className={`aspect-[4/3] rounded-xl border-2 border-dashed bg-[#FBFAF6] flex flex-col items-center justify-center gap-1.5 text-[13px] font-semibold transition-colors hover:border-[#0F6E56] hover:text-[#0F6E56] hover:bg-[#F2FAF6] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C] ${
              error ? 'border-[#D14343] text-[#B42318]' : 'border-[#D8D3C7] text-[#5B6B76]'
            }`}
          >
            {uploading ? <SpinnerIcon size={20} className="animate-spin" /> : <PhotoAddIcon size={20} />}
            {uploading ? 'Uploading…' : 'Add photo'}
          </button>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple={max > 1}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
      <p className="text-[13px] text-[#5B6B76] mt-2.5">
        JPG, PNG or WebP, up to 5 MB each. {max > 1 ? `Up to ${max} photos.` : ''}
      </p>
      {(uploadError || error) && <p role="alert" className="text-[13px] text-[#B42318] mt-1">{uploadError || error}</p>}
    </div>
  )
}
