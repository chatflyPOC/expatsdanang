/**
 * Best-effort, per-instance rate limiting for public form endpoints.
 *
 * Serverless instances do not share memory, so this cannot stop a determined
 * attacker spreading requests across instances. What it does stop is the
 * common case: one script hammering one warm instance. The honeypot field and
 * admin review do the rest. Move to a shared store (Upstash, a Supabase table)
 * if abuse ever shows up in the submissions list.
 */

const buckets = new Map<string, number[]>()

export function rateLimit(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now()
  const hits = (buckets.get(key) ?? []).filter((t) => now - t < windowMs)
  if (hits.length >= limit) {
    buckets.set(key, hits)
    return false
  }
  hits.push(now)
  buckets.set(key, hits)
  // Keep the map from growing without bound on a long-lived instance.
  if (buckets.size > 5000) {
    for (const [k, v] of buckets) {
      if (!v.some((t) => now - t < windowMs)) buckets.delete(k)
    }
  }
  return true
}

export function clientIp(headers: Headers): string {
  return headers.get('x-forwarded-for')?.split(',')[0]?.trim() || headers.get('x-real-ip') || 'unknown'
}
