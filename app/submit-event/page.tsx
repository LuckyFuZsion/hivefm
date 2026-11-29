import type { Metadata } from 'next'
import { SubmitEventForm } from '@/components/events/submit-event-form'
import { PageHeader } from '@/components/shared/page-header'

export const metadata: Metadata = {
  title: 'Submit an event',
  description: 'Tell Hive FM about an event in Grantham and the surrounding area, and we may feature it on air and on this site.',
}

export default function SubmitEventPage() {
  return (
    <>
      <PageHeader
        eyebrow="What's on"
        title="Submit an event"
        intro="Got something happening in Grantham? Send it to us. A member of the Hive FM team checks every submission before it is published."
      />
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <SubmitEventForm />
      </div>
    </>
  )
}
