'use client'
import { useEffect } from 'react'

// Ids already counted in this tab, so a remount (React's dev double effect,
// back/forward navigation within the app) does not count the same view twice.
const counted = new Set<string>()

/**
 * Records one view of a rental listing. The listing page is ISR-cached, so a
 * view can no longer be counted while it renders; the browser reports it.
 */
export function ViewBeacon({ id }: { id: string }) {
  useEffect(() => {
    if (counted.has(id)) return
    counted.add(id)
    fetch(`/api/rentals/${id}`, { method: 'POST', keepalive: true }).catch(() => {
      // A lost view count is not worth surfacing.
    })
  }, [id])
  return null
}
