'use client'
import { useSyncExternalStore } from 'react'

const MINUTE = 60_000
const subscribe = (tick: () => void) => {
  const t = setInterval(tick, 15_000)
  return () => clearInterval(t)
}
const thisMinute = () => Math.floor(Date.now() / MINUTE) * MINUTE

/**
 * The current time to the minute. The first render uses the time the page was
 * built, so it matches the cached HTML; the browser's clock takes over right
 * after. That is what keeps "Tonight" true on a page cached yesterday.
 */
export function useNow(renderedAt: number): number {
  return useSyncExternalStore(subscribe, thisMinute, () => renderedAt)
}
