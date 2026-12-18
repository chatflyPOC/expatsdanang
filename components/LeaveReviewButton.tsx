'use client'
import { useState } from 'react'
import { createPortal } from 'react-dom'
import { CloseIcon, PenIcon, StarIcon, VerifiedIcon } from '@/components/icons'
import { Button, IconButton } from '@/components/ui/Button'

export function LeaveReviewButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        <PenIcon /> Leave a review
      </Button>
      {open && createPortal(<ReviewModal onClose={() => setOpen(false)} />, document.body)}
    </>
  )
}

function ReviewModal({ onClose }: { onClose: () => void }) {
  const [rating, setRating] = useState(5)
  const [hover, setHover] = useState(0)
  const [name, setName] = useState('')
  const [info, setInfo] = useState('')
  const [quote, setQuote] = useState('')
  const [state, setState] = useState<'idle' | 'sending' | 'done' | 'error'>('idle')
  const [err, setErr] = useState<string | null>(null)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErr(null)
    if (quote.trim().length < 10) { setErr('Please write at least 10 characters.'); return }
    if (!name.trim()) { setErr('Please add your name.'); return }
    if (!info.trim()) { setErr('Please add where you are from.'); return }
    setState('sending')
    try {
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ author_name: name, author_info: info || undefined, rating, quote }),
      })
      if (!res.ok) throw new Error()
      setState('done')
    } catch {
      setState('error')
      setErr('Something went wrong. Please try again.')
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/40 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden animate-fade-up"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E7EB]">
          <p className="font-semibold text-gray-900">Share your experience</p>
          <IconButton label="Close" variant="quiet" size="sm" className="-mr-2.5" onClick={onClose}>
            <CloseIcon />
          </IconButton>
        </div>

        {state === 'done' ? (
          <div className="px-6 py-12 text-center">
            <VerifiedIcon size={44} className="text-[#0F6E56] mx-auto mb-4" />
            <p className="font-bold text-[#0E1E2B] mb-1">Thank you</p>
            <p className="text-sm text-gray-500 mb-6">Your review was submitted and will appear once approved.</p>
            <Button variant="secondary" onClick={onClose}>
              Close
            </Button>
          </div>
        ) : (
          <form onSubmit={submit} className="px-6 py-5 space-y-4">
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Your rating</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    onMouseEnter={() => setHover(n)}
                    onMouseLeave={() => setHover(0)}
                    onClick={() => setRating(n)}
                    aria-label={`${n} star${n > 1 ? 's' : ''}`}
                  >
                    <StarIcon
                      size={28}
                      className={(hover || rating) >= n ? 'text-amber-400 fill-amber-400' : 'text-gray-300'}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-sm font-medium text-gray-700 mb-1.5 block">Your review</label>
              <textarea
                value={quote}
                onChange={(e) => setQuote(e.target.value)}
                rows={4}
                placeholder="What did we help you with? How was the experience?"
                className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75] resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Name</label>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Tom H."
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75]"
                />
              </div>
              <div>
                <label className="text-sm font-medium text-gray-700 mb-1.5 block">Where from</label>
                <input
                  value={info}
                  onChange={(e) => setInfo(e.target.value)}
                  placeholder="UK, An Thuong"
                  className="w-full border border-[#E5E7EB] rounded-lg px-3 py-2 text-sm outline-none focus:border-[#1D9E75]"
                />
              </div>
            </div>

            {err && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{err}</p>}

            <Button type="submit" size="lg" block loading={state === 'sending'}>
              Submit review
            </Button>
          </form>
        )}
      </div>
    </div>
  )
}
