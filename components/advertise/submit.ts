'use client'
import { useEffect, useRef } from 'react'
import type { FieldValues, Path, UseFormReturn } from 'react-hook-form'
import type { SubmissionKind } from '@/lib/advertise'

/**
 * Keeps an unfinished form in sessionStorage, so a reload or a trip to the
 * rules page does not throw away a long listing or a whole article.
 */
export function useSessionDraft<T extends FieldValues>(key: string, form: UseFormReturn<T>, onRestore?: (v: T) => void) {
  const restored = useRef(false)
  const { watch, reset } = form

  useEffect(() => {
    if (restored.current) return
    restored.current = true
    try {
      const saved = sessionStorage.getItem(key)
      if (saved) {
        const values = JSON.parse(saved) as T
        reset(values, { keepDefaultValues: true })
        onRestore?.(values)
      }
    } catch {
      // A corrupt draft is not worth an error; start fresh.
    }
  }, [key, reset, onRestore])

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined
    const sub = watch((values) => {
      clearTimeout(timer)
      timer = setTimeout(() => {
        try {
          sessionStorage.setItem(key, JSON.stringify(values))
        } catch {
          // Quota exceeded on a very long article: drafts are a convenience.
        }
      }, 400)
    })
    return () => {
      clearTimeout(timer)
      sub.unsubscribe()
    }
  }, [key, watch])
}

export class SubmitError extends Error {
  issues: { path: string; message: string }[]
  constructor(message: string, issues: { path: string; message: string }[] = []) {
    super(message)
    this.issues = issues
  }
}

/** Posts the order; resolves with its id. Throws SubmitError with per-field issues. */
export async function submitOrder(kind: SubmissionKind, values: object): Promise<string> {
  const res = await fetch('/api/advertise/submissions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ kind, ...values }),
  })
  const json = await res.json().catch(() => ({}))
  if (!res.ok || !json.id) throw new SubmitError(json.error || 'Something went wrong. Please try again.', json.issues ?? [])
  return json.id as string
}

/** Puts server-side validation messages next to the fields they belong to. */
export function applyServerIssues<T extends FieldValues>(form: UseFormReturn<T>, issues: { path: string; message: string }[]) {
  for (const issue of issues) {
    if (issue.path) form.setError(issue.path as Path<T>, { message: issue.message })
  }
}
