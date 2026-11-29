'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { EventCard } from '@/components/events/event-card'
import { useFreshEvents } from '@/components/events/use-fresh-events'
import type { HiveEvent } from '@/lib/events'
import { linkButton } from '@/lib/ui'

/** Homepage showcase: the nearest upcoming event, kept fresh in the browser. Hidden when there are none. */
export function NextEvent({ initial, today }: { initial: HiveEvent[] | null; today: string }) {
  const { events, today: now } = useFreshEvents(initial, today)
  const next = events?.[0]
  if (!next) return null

  return (
    <section aria-labelledby="next-event-heading" className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 id="next-event-heading" className="text-2xl font-bold sm:text-3xl">
          Next event
        </h2>
        <Link href="/events" className={linkButton('outline')}>
          All events <ArrowRight className="size-5" aria-hidden="true" />
        </Link>
      </div>
      <EventCard event={next} featured today={now} className="mt-6 border-2 border-primary" />
    </section>
  )
}
