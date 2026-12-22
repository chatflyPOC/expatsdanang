import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { getUpcomingOccurrences } from '@/lib/events-server'
import { EventsBrowser } from '@/components/events/EventsBrowser'
import { HostBand } from '@/components/events/HostBand'
import { TodaySheet } from '@/components/events/TodaySheet'

// Events are added and changed through the API, which refreshes this page at
// once. The interval only keeps the cached copy's "today" from going stale.
export const revalidate = 900

export async function generateMetadata(): Promise<Metadata> {
  const events = await getUpcomingOccurrences()
  return {
    ...pageMetadata({
      title: 'Events for Expats in Da Nang: What’s On This Week',
      description:
        'Meetups, language exchanges, live music, classes and days out in Da Nang where English is enough. See what is on tonight, this weekend and in the weeks ahead.',
      path: '/events',
      keywords: ['events in Da Nang', 'Da Nang expat events', 'things to do in Da Nang this week', 'Da Nang meetups'],
    }),
    // An empty calendar is not worth a search result.
    ...(events.length === 0 ? { robots: { index: false, follow: true } } : {}),
  }
}

export default async function EventsPage() {
  const events = await getUpcomingOccurrences()
  // eslint-disable-next-line react-hooks/purity -- a server component: this is the time the page was built
  const renderedAt = Date.now()

  return (
    <div className="bg-[#FBFAF6] pb-20">
      <section className="bg-[#0A3A5C] px-4 pt-10 pb-14 text-white sm:px-6 sm:pt-12 sm:pb-16 lg:px-8">
        <div className="mx-auto max-w-[1200px]">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
            <h1 className="flex-[1_1_420px] font-display text-[34px] font-extrabold leading-[1.04] tracking-[-0.035em] [text-wrap:balance] sm:text-[54px]">
              What’s on in Da&nbsp;Nang for&nbsp;expats
            </h1>
            <p className="max-w-[380px] text-[#C5E0F2]">
              Meetups, music, classes and days out where English is enough and nobody minds if you come alone.
            </p>
          </div>
          {events.length > 0 ? (
            <TodaySheet events={events} renderedAt={renderedAt} limit={4} moreHref="#calendar" />
          ) : (
            <p className="rounded-[14px] bg-white/10 px-6 py-8 text-[17px]">
              The calendar is empty right now. New events are added every week, so look in again soon.
            </p>
          )}
        </div>
      </section>

      {events.length > 0 && (
        <section id="calendar" aria-label="Calendar" className="scroll-mt-16 px-4 pt-9 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-[1200px]">
            <EventsBrowser events={events} renderedAt={renderedAt} />
          </div>
        </section>
      )}

      <section className="px-4 pt-[72px] sm:px-6 lg:px-8">
        <div className="mx-auto max-w-[1200px]"><HostBand /></div>
      </section>
    </div>
  )
}
