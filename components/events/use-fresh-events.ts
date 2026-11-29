'use client'

import { useEffect, useState } from 'react'
import { fetchUpcomingEvents, todayInLondon, type HiveEvent } from '@/lib/events'

const REFRESH_MS = 5 * 60_000

/**
 * Starts with the events the server rendered, then fetches the latest straight from Hive FM's
 * feed in the visitor's browser, and again every few minutes while the page is open.
 * This means a visitor never sees a stale cached copy, even on a quiet day. `today` is also
 * recalculated in the browser so Today / This weekend labels are right.
 */
export function useFreshEvents(initial: HiveEvent[] | null, initialToday: string) {
  const [events, setEvents] = useState<HiveEvent[] | null>(initial)
  const [today, setToday] = useState(initialToday)

  useEffect(() => {
    let cancelled = false
    async function refresh() {
      const fresh = await fetchUpcomingEvents({ cache: 'no-store' })
      if (cancelled) return
      setToday(todayInLondon())
      if (fresh) setEvents(fresh)
    }
    void refresh()
    const id = setInterval(() => {
      if (document.visibilityState === 'visible') void refresh()
    }, REFRESH_MS)
    return () => {
      cancelled = true
      clearInterval(id)
    }
  }, [])

  return { events, today }
}
