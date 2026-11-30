import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Megaphone, Mic2, Smartphone } from 'lucide-react'
import { OnAirCard } from '@/components/now-playing/on-air-card'
import { NextEvent } from '@/components/events/next-event'
import { RecentlyPlayed } from '@/components/now-playing/recently-played'
import { ListenLiveButton } from '@/components/player/listen-live-button'
import { PresenterGrid } from '@/components/presenters/presenter-grid'
import { TeamSection } from '@/components/presenters/team-section'
import { getUpcomingEvents, todayInLondon } from '@/lib/events'
import { getPresenters } from '@/lib/presenters'
import { getSchedule } from '@/lib/schedule-live'
import { SITE, SITE_DESCRIPTION } from '@/lib/site'
import { linkButton } from '@/lib/ui'

// The homepage's link preview names its own address (og:url). Setting openGraph here replaces the
// site-wide one, so the shared fields are repeated.
export const metadata: Metadata = {
  openGraph: {
    type: 'website',
    locale: 'en_GB',
    url: '/',
    siteName: SITE.name,
    title: `${SITE.name} | Bringing Grantham Together`,
    description: SITE_DESCRIPTION,
  },
}

/** Matches RECORDINGS_REVALIDATE_SECONDS in lib/recordings.ts */
export const revalidate = 43200

export default async function HomePage() {
  const [presenters, slots, events] = await Promise.all([
    getPresenters(),
    getSchedule(),
    getUpcomingEvents(),
  ])

  return (
    <>
      <section className="on-dark honeycomb bg-foreground text-background">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:py-16">
          <div className="grid items-center gap-8 lg:grid-cols-2 lg:gap-12">
            <div className="relative order-2 overflow-hidden rounded-3xl border border-primary/25 bg-black/60 p-6 shadow-2xl shadow-black/50 backdrop-blur-sm sm:p-8 lg:order-1 lg:p-10">
              <span aria-hidden="true" className="absolute inset-y-6 left-0 w-1.5 rounded-r-full bg-primary sm:inset-y-8 lg:inset-y-10" />
              <p className="text-sm font-bold uppercase tracking-widest text-primary">
                {SITE.frequency} · {SITE.town}, {SITE.county}
              </p>
              <h1 className="mt-3 text-5xl font-extrabold leading-tight text-balance sm:text-6xl xl:text-7xl">
  Welcome to <span className="text-primary">Hive FM</span>
  </h1>
  <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty">
  Welcome to the home of 97.2 Hive FM. Broadcasting 24 hours a day, 7 days a week, from the
  BHive Community Centre in Grantham, Lincolnshire. We aim to bring you up to date with the
  latest news and events going on in the town and the surrounding areas.
  </p>
  <p className="mt-4 max-w-xl text-lg leading-relaxed text-pretty">
  Along with great music, speciality shows every evening and weekends, we&apos;re sure there&apos;ll
  be something for everyone.
  </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ListenLiveButton size="large" />
                <Link href="/schedule" className={linkButton('outline', 'h-16 border-2 border-background bg-transparent px-8 text-lg text-background hover:bg-background hover:text-foreground')}>
                  See the schedule
                </Link>
              </div>
            </div>
            <div className="order-1 flex justify-center lg:order-2 lg:justify-end">
              <Image
                src="/images/hive-fm-bee-mascot-hero.webp"
                alt="97.2 Hive FM mascot: a cheerful bee wearing headphones and holding a honey dipper"
                width={901}
                height={971}
                priority
                sizes="(min-width: 1024px) 384px, (min-width: 640px) 320px, 272px"
                className="h-auto w-full max-w-[17rem] drop-shadow-2xl sm:max-w-[20rem] lg:max-w-[24rem]"
              />
            </div>
          </div>
          <div className="mt-12 lg:mt-16">
            <OnAirCard slots={slots} />
          </div>
        </div>
      </section>

      <RecentlyPlayed />

      <section aria-labelledby="presenters-heading" className="bg-muted">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="presenters-heading" className="text-2xl font-bold sm:text-3xl">
              Meet your presenters
            </h2>
            <Link href="/presenters" className={linkButton('outline')}>
              All presenters <ArrowRight className="size-5" aria-hidden="true" />
            </Link>
          </div>
          <PresenterGrid presenters={presenters} initialCount={8} />
        </div>
      </section>

      <TeamSection />

      <NextEvent initial={events} today={todayInLondon()} />

      <section aria-labelledby="more-heading" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 id="more-heading" className="sr-only">
          More from Hive FM
        </h2>
        <ul className="grid gap-5 md:grid-cols-3">
          <li className="rounded-3xl bg-primary p-7 text-primary-foreground">
            <Mic2 className="size-9" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-bold">Get involved</h3>
            <p className="mt-2 leading-relaxed">
              Volunteer, present your own show or help behind the scenes. No experience needed.
            </p>
            <Link href="/get-involved" className={linkButton('default', 'mt-5 bg-foreground text-background hover:bg-foreground/85')}>
              Join the hive
            </Link>
          </li>
          <li className="rounded-3xl border bg-card p-7">
            <Megaphone className="size-9" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-bold">Advertise with us</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              Reach local listeners and support a registered charity at the same time.
            </p>
            <Link href="/advertise" className={linkButton('outline', 'mt-5')}>
              Advertising info
            </Link>
          </li>
          <li className="rounded-3xl border bg-card p-7">
            <Smartphone className="size-9" aria-hidden="true" />
            <h3 className="mt-4 text-xl font-bold">Take us with you</h3>
            <p className="mt-2 leading-relaxed text-muted-foreground">
              Listen on the go with the free Hive FM app for Android and iPhone.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={SITE.googlePlay} target="_blank" rel="noopener noreferrer" className={linkButton('outline')}>
                Google Play<span className="sr-only"> (opens in a new tab)</span>
              </a>
              <a href={SITE.appStore} target="_blank" rel="noopener noreferrer" className={linkButton('outline')}>
                App Store<span className="sr-only"> (opens in a new tab)</span>
              </a>
            </div>
          </li>
        </ul>
      </section>
    </>
  )
}
