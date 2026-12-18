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
      <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
        {value.map((url, i) => (
          <div key={url} className="relative aspect-[4/3] rounded-lg overflow-hidden border border-[#E5E7EB] bg-gray-50 group">
            {/* eslint-disable-next-line @next/next/no-img-element -- just-uploaded preview, not a page image */}
            <img src={url} alt="" className="w-full h-full object-cover" />
            {showCover && i === 0 && (
              <span className="absolute bottom-1 left-1 text-[10px] font-semibold bg-[#1D9E75] text-white px-1.5 py-0.5 rounded">
                Cover
              </span>
            )}
            <div className="absolute top-1 right-1 flex gap-1">
              {showCover && i > 0 && (
                <button
                  type="button"
                  onClick={() => makeCover(i)}
                  title="Use as cover"
                  className="w-6 h-6 rounded-full bg-white/90 text-gray-600 flex items-center justify-center hover:text-[#1D9E75]"
                >
                  <StarIcon size={12} />
                </button>
              )}
              <button
                type="button"
                onClick={() => remove(i)}
                title="Remove"
                className="w-6 h-6 rounded-full bg-white/90 text-gray-600 flex items-center justify-center hover:text-red-500"
              >
                <CloseIcon size={13} />
              </button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="aspect-[4/3] rounded-lg border-2 border-dashed border-[#D1D5DB] text-gray-400 flex flex-col items-center justify-center gap-1 text-xs hover:border-[#1D9E75] hover:text-[#1D9E75] transition-colors disabled:opacity-60"
          >
            {uploading ? <SpinnerIcon size={18} className="animate-spin" /> : <PhotoAddIcon size={18} />}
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
      <p className="text-xs text-gray-400 mt-2">
        JPG, PNG or WebP, up to 5 MB each. {max > 1 ? `Up to ${max} photos.` : ''}
      </p>
      {(uploadError || error) && <p className="text-xs text-red-500 mt-1">{uploadError || error}</p>}
    </div>
  )
}
