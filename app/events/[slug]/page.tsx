import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import {
  ArrowRightIcon, ChatIcon, ChevronLeftIcon, ClockIcon, ExternalIcon, GlobeIcon, InfoIcon, MoneyIcon, PinIcon,
} from '@/components/icons'
import { ButtonLink } from '@/components/ui/Button'
import { JsonLd } from '@/components/JsonLd'
import { CalendarHoles } from '@/components/events/EventBits'
import { AddToCalendar, EventStatusBand, PosterStrip, ShareButton } from '@/components/events/EventClientBits'
import { EventArt } from '@/components/events/EventArt'
import { COMPANY } from '@/lib/company'
import { absoluteUrl, breadcrumbLd, pageMetadata, OG_IMAGE } from '@/lib/seo'
import {
  EVENT_CATEGORY, contactKind, eventPath, formatDayLong, formatDayShort, formatEventPrice, formatTimeRange,
  nextPerEvent, vnDay, vnIso, type CalendarEntry,
} from '@/lib/events'
import { getEventBySlug, getUpcomingOccurrences, type EventDate, type EventDetail } from '@/lib/events-server'

export const revalidate = 900

// Every event page is built on its first visit and cached from then on.
export function generateStaticParams() {
  return []
}

/** The date the page is about: the next one still on, else the next cancelled one, else the last. */
function mainDate(dates: EventDate[], now: number): EventDate {
  const ahead = dates.filter((d) => d.end > now)
  return ahead.find((d) => !d.cancelled) ?? ahead[0] ?? dates[dates.length - 1]
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const event = await getEventBySlug(slug)
  if (!event || event.dates.length === 0) return { title: 'Event not found', robots: { index: false } }
  const now = Date.now()
  const date = mainDate(event.dates, now)
  const meta = pageMetadata({
    title: `${event.title}, ${formatDayShort(vnDay(date.start))} in Da Nang`,
    description: `${formatDayLong(vnDay(date.start))} at ${event.venue}, ${event.district_label}. ${event.description}`
      .replace(/\s+/g, ' ').slice(0, 158),
    path: eventPath(slug),
  })
  const image = event.poster_url
  return {
    ...meta,
    ...(image ? {
      openGraph: { ...meta.openGraph, images: [{ url: image, alt: event.title }] },
      twitter: { card: 'summary_large_image', images: [image] },
    } : {}),
    // The page stays open for old links, but a past event is no search result.
    ...(date.end <= now ? { robots: { index: false, follow: true } } : {}),
  }
}

function eventLd(event: EventDetail, date: EventDate) {
  const url = absoluteUrl(eventPath(event.slug))
  return {
    '@type': 'Event',
    '@id': `${url}#event`,
    url,
    name: event.title,
    description: event.description,
    startDate: vnIso(date.start),
    endDate: vnIso(date.end),
    eventStatus: `https://schema.org/${date.cancelled ? 'EventCancelled' : 'EventScheduled'}`,
    eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
    image: [event.poster_url ?? absoluteUrl(OG_IMAGE)],
    inLanguage: 'en',
    isAccessibleForFree: event.price_vnd === 0,
    location: {
      '@type': 'Place',
      name: event.venue,
      address: {
        '@type': 'PostalAddress',
        streetAddress: event.district_label,
        addressLocality: 'Da Nang',
        addressCountry: 'VN',
      },
      hasMap: event.maps_url,
    },
    organizer: { '@type': 'Organization', name: event.host_name },
    offers: {
      '@type': 'Offer',
      url,
      price: event.price_vnd,
      priceCurrency: 'VND',
      availability: `https://schema.org/${date.soldOut ? 'SoldOut' : 'InStock'}`,
    },
  }
}

function Fact({ icon: Icon, title, text, action }: {
  icon: typeof ClockIcon
  title: string
  text?: string
  action?: React.ReactNode
}) {
  return (
    <div className="flex items-start gap-3 border-t border-[#ECE9E1] px-5 py-3.5">
      <Icon size={20} className="mt-0.5 shrink-0 text-[#0F6E56]" />
      <div className="min-w-0 flex-1">
        <p className="font-bold [overflow-wrap:anywhere]">{title}</p>
        {text && <p className="text-[15px] text-[#4E5D68] [overflow-wrap:anywhere]">{text}</p>}
      </div>
      {action}
    </div>
  )
}

export default async function EventPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const [event, upcoming] = await Promise.all([getEventBySlug(slug), getUpcomingOccurrences()])
  if (!event || event.dates.length === 0) notFound()

  // eslint-disable-next-line react-hooks/purity -- a server component: this is the time the page was built
  const now = Date.now()
  const date = mainDate(event.dates, now)
  const over = date.end <= now
  const c = EVENT_CATEGORY[event.category]
  const url = absoluteUrl(eventPath(slug))
  const hostPaid = event.source === 'host'

  const later = event.dates.filter((d) => d.start > date.start && !d.cancelled)
  const laterText = later.length > 0
    ? `Also ${later.slice(0, 4).map((d) => formatDayShort(vnDay(d.start))).join(', ')}${later.length > 4 ? ` and ${later.length - 4} more` : ''}`
    : undefined
  const more = nextPerEvent(upcoming.filter((o) => o.slug !== slug && !o.cancelled)).slice(0, 8)

  const contact = event.contact_url
  const kind = contact ? contactKind(contact) : null
  const contactLabel = kind === 'whatsapp' ? 'Ask the host on WhatsApp' : kind === 'zalo' ? 'Ask the host on Zalo' : 'Book or contact the host'
  // Paid links are marked as such for search engines, as on sponsored guides.
  const rel = `noopener noreferrer nofollow${hostPaid ? ' sponsored' : ''}`

  const entry: CalendarEntry = {
    uid: date.id,
    title: event.title,
    location: `${event.venue}, ${event.district_label}, Da Nang`,
    details: event.description,
    url,
    start: date.start,
    end: date.end,
  }
  const report = `mailto:${COMPANY.email}?subject=${encodeURIComponent(`Problem with an event: ${event.title}`)}&body=${encodeURIComponent(`${url}\n\nWhat is wrong: `)}`

  return (
    <div className="bg-[#FBFAF6] px-4 pt-7 pb-20 text-[#0E1E2B] sm:px-6 lg:px-8">
      <JsonLd
        data={[
          ...(over ? [] : [eventLd(event, date)]),
          breadcrumbLd([{ name: 'Home', path: '/' }, { name: 'Events', path: '/events' }, { name: event.title, path: eventPath(slug) }]),
        ]}
      />
      <div className="mx-auto max-w-[1200px]">
        <Link href="/events" className="inline-flex min-h-11 items-center gap-1.5 text-[15px] font-bold hover:text-[#0F6E56]">
          <ChevronLeftIcon size={18} /> All events
        </Link>

        <div className="mt-3 grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
          <div
            aria-hidden="true"
            className="flex max-h-[720px] w-full flex-col overflow-hidden rounded-[6px_6px_18px_18px] shadow-[0_6px_0_#E4DFD2,0_12px_0_#CFC8B7] max-lg:mb-3"
            style={{ background: c.bg, color: c.fg }}
          >
            <div className="bg-[#0A3A5C] py-2.5"><CalendarHoles className="bg-[#FBFAF6]" /></div>
            <div className="flex justify-between gap-4 px-5 pt-5 font-bold sm:px-7">
              <span>{formatDayLong(vnDay(date.start))}</span>
              <span>{formatEventPrice(event.price_vnd)}</span>
            </div>
            <p className="px-5 pt-3 pb-5 font-display text-[32px] font-extrabold leading-[1.04] tracking-[-0.035em] [overflow-wrap:anywhere] [text-wrap:balance] sm:px-7 sm:text-[46px]">
              {event.title}
            </p>
            {event.poster_url ? (
              <div className="relative min-h-[320px] flex-1 lg:min-h-[440px]">
                <Image src={event.poster_url} alt="" fill preload sizes="(max-width: 1024px) 100vw, 590px" className="object-contain object-bottom" />
              </div>
            ) : (
              <EventArt category={event.category} fit="meet" className="block w-full" />
            )}
          </div>

          <div className="flex flex-col gap-5">
            <div className="overflow-hidden rounded-[18px] border border-[#E7E4DC] bg-white">
              <EventStatusBand date={date} renderedAt={now} />
              <div className="px-5 py-5">
                <h1 className="font-display text-[28px] font-extrabold leading-[1.1] tracking-[-0.03em] [overflow-wrap:anywhere] [text-wrap:balance] sm:text-[36px]">
                  {event.title}
                </h1>
                <p className="mt-2.5 text-[15px] text-[#4E5D68]">
                  {c.label} · hosted by <strong className="font-bold text-[#0E1E2B]">{event.host_name}</strong>
                </p>
              </div>
              <Fact icon={ClockIcon} title={formatTimeRange(date.start, date.end)} text={laterText} />
              <Fact
                icon={PinIcon}
                title={event.venue}
                text={`${event.district_label}, Da Nang`}
                action={
                  <a
                    href={event.maps_url}
                    target="_blank"
                    rel={rel}
                    className="-my-1.5 inline-flex min-h-11 items-center gap-1.5 rounded-md text-[15px] font-bold text-[#0F6E56] hover:underline focus-visible:outline-2 focus-visible:outline-[#0A3A5C]"
                  >
                    Directions <ExternalIcon size={15} />
                  </a>
                }
              />
              <Fact icon={MoneyIcon} title={event.price_vnd === 0 ? 'Free entry' : `${formatEventPrice(event.price_vnd)} per person`} text={event.price_note ?? undefined} />
              <Fact
                icon={GlobeIcon}
                title={`${new Intl.ListFormat('en').format(event.languages)} spoken`}
                text={event.solo_friendly ? 'Easy to join on your own' : undefined}
              />
            </div>

            {over ? (
              <ButtonLink href="/events" size="lg" block>See what is on now <ArrowRightIcon /></ButtonLink>
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {contact && !date.cancelled && (
                  <a
                    href={contact}
                    target="_blank"
                    rel={rel}
                    className={`col-span-2 inline-flex h-[54px] items-center justify-center gap-2 rounded-[14px] text-base font-bold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0A3A5C] ${
                      kind === 'whatsapp'
                        ? 'bg-[#25D366] text-[#06301F] shadow-[inset_0_-2px_0_rgba(0,0,0,0.16)] hover:bg-[#22C35E]'
                        : 'bg-[#0F6E56] text-white shadow-[inset_0_-2px_0_rgba(0,0,0,0.2)] hover:bg-[#0B5C48]'
                    }`}
                  >
                    {kind === 'link' ? <ExternalIcon size={20} /> : <ChatIcon size={20} />} {contactLabel}
                  </a>
                )}
                {date.cancelled ? (
                  <ButtonLink href="/events" size="lg" block>See other events</ButtonLink>
                ) : (
                  <AddToCalendar entry={entry} icsHref={`${eventPath(slug)}/calendar.ics`} />
                )}
                <ShareButton title={event.title} url={url} />
              </div>
            )}
          </div>
        </div>

        <div className="mt-11 grid items-start gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-10">
          <div>
            <h2 className="mb-2 text-[24px] font-extrabold tracking-[-0.02em]">About this event</h2>
            <p className="max-w-[65ch] whitespace-pre-line leading-relaxed text-[#3E4E59] [overflow-wrap:anywhere]">{event.description}</p>
          </div>
          <p className="flex gap-2.5 rounded-[14px] bg-[#F1EEE6] px-4 py-3.5 text-sm leading-relaxed text-[#3E4E59]">
            <InfoIcon size={20} className="shrink-0" />
            <span>
              {hostPaid
                ? 'Posted and paid for by the host. We check that an event is real before it goes up, but times can change, so ask the host before a long trip. '
                : <>
                    Added by our team from{' '}
                    <a href={event.source_url!} target="_blank" rel="noopener noreferrer nofollow" className="font-bold underline underline-offset-2">public information</a>
                    . Times can change, so check with the host before a long trip.{' '}
                  </>}
              <a href={report} className="font-bold underline underline-offset-2">Report a problem</a>
            </span>
          </p>
        </div>

        {more.length > 0 && (
          <section aria-labelledby="more" className="mt-[72px]">
            <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
              <h2 id="more" className="font-display text-[26px] font-extrabold leading-[1.08] tracking-[-0.03em] sm:text-[36px]">Also coming up</h2>
              <Link href="/events" className="inline-flex min-h-11 items-center gap-1.5 font-bold hover:text-[#0F6E56]">
                See all events <ArrowRightIcon size={18} />
              </Link>
            </div>
            <PosterStrip events={more} renderedAt={now} />
          </section>
        )}
      </div>
    </div>
  )
}
