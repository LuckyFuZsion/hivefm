import type { Metadata } from 'next'
import Link from 'next/link'
import { CalendarPlus } from 'lucide-react'
import { EventsList } from '@/components/events/events-list'
import { PageHeader } from '@/components/shared/page-header'
import { eventsJsonLd } from '@/lib/event-schema'
import { getUpcomingEvents, todayInLondon } from '@/lib/events'
import { linkButton } from '@/lib/ui'

export const metadata: Metadata = {
  title: 'Events',
  description: 'Upcoming events from Hive FM 97.2 and the Grantham community.',
}

export const revalidate = 600

export default async function EventsPage() {
  const events = await getUpcomingEvents()
  const today = todayInLondon()

  return (
    <>
      <PageHeader
        eyebrow="What's on"
        title="Upcoming events"
        intro="Everything coming up from Hive FM and around Grantham."
      />
      {events && events.length > 0 && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: eventsJsonLd(events) }} />
      )}
      <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
        <EventsList events={events} today={today} />
        <div className="mt-14 rounded-3xl bg-primary p-8 text-primary-foreground">
          <h2 className="text-2xl font-bold">Got an event to share?</h2>
          <p className="mt-2 text-lg">
            Tell us about an event in Grantham and the surrounding area. Our team checks every submission before it is published.
          </p>
          <Link href="/submit-event" className={linkButton('default', 'mt-5 bg-foreground text-background hover:bg-foreground/85')}>
            <CalendarPlus className="size-5" aria-hidden="true" />
            Submit an event
          </Link>
        </div>
      </div>
    </>
  )
}
