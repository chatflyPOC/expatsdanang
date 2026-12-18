'use client'
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { CheckIcon, CopyIcon } from '@/components/icons'

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false)
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(value)
          setCopied(true)
          setTimeout(() => setCopied(false), 1500)
        } catch {
          // Clipboard blocked (insecure context, permissions): the value is on screen anyway.
        }
      }}
      className="inline-flex items-center gap-1 text-xs text-[#1D9E75] hover:text-[#0F6E56] px-2 py-1 rounded-md hover:bg-[#E1F5EE] transition-colors"
      aria-label={`Copy ${label}`}
    >
      {copied ? <CheckIcon size={13} /> : <CopyIcon size={13} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  )
}

/** Re-renders the server page every `seconds` while the order is waiting on us. */
export function AutoRefresh({ seconds = 60 }: { seconds?: number }) {
  const router = useRouter()
  useEffect(() => {
    const t = setInterval(() => router.refresh(), seconds * 1000)
    return () => clearInterval(t)
  }, [router, seconds])
  return null
}
