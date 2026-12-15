// Server-only: imports node:crypto and next/headers, so a client import fails at build.
import { randomInt } from 'node:crypto'
import { createClient } from '@/lib/supabase/server'
import { gcsPublicPrefix } from '@/lib/gcs'

/** Folder public uploads go to. Only URLs under it are accepted in a submission. */
export const SUBMISSION_UPLOAD_FOLDER = 'submissions/'

export function submissionImagePrefix(): string {
  return gcsPublicPrefix(SUBMISSION_UPLOAD_FOLDER)
}

export function isSubmissionImage(url: string | undefined | null): boolean {
  return !!url && url.startsWith(submissionImagePrefix())
}

// No 0/O, 1/I/L: the code is read off a screen and typed into a banking app.
const CODE_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'

/** Order code for the transfer message, e.g. EDN7K3Q9X. */
export function newOrderCode(): string {
  let code = 'EDN'
  for (let i = 0; i < 6; i++) code += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)]
  return code
}

export function siteUrl(): string {
  return (process.env.NEXT_PUBLIC_SITE_URL || 'https://expatsdanang.com').replace(/\/$/, '')
}

export function orderUrl(id: string): string {
  return `${siteUrl()}/advertise/order/${id}`
}

/** ASCII slug, Vietnamese diacritics folded. */
export function slugify(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 80)
    .replace(/-$/, '')
}

export function addMonths(date: Date, months: number): Date {
  const d = new Date(date)
  d.setMonth(d.getMonth() + months)
  return d
}

/** The signed-in user, if their profile says admin. */
export async function requireAdmin(): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { ok: false, status: 401, error: 'Not authenticated' }
  const { data: profile } = await supabase.from('profiles').select('role').eq('user_id', user.id).single()
  if (profile?.role !== 'admin') return { ok: false, status: 403, error: 'Admin only' }
  return { ok: true }
}
