import { icsFile, eventPath } from '@/lib/events'
import { getEventBySlug } from '@/lib/events-server'
import { absoluteUrl } from '@/lib/seo'

/** The event's next date as a calendar file, for Apple Calendar and Outlook. */
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const event = await getEventBySlug(slug)
  const now = Date.now()
  const date = event?.dates.find((d) => d.end > now && !d.cancelled)
  if (!event || !date) return new Response('This event has no upcoming date.', { status: 404 })
  const body = icsFile({
    uid: date.id,
    title: event.title,
    location: `${event.venue}, ${event.district_label}, Da Nang`,
    details: event.description,
    url: absoluteUrl(eventPath(slug)),
    start: date.start,
    end: date.end,
  }, now)
  return new Response(body, {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="${slug}.ics"`,
      'Cache-Control': 'public, max-age=300',
    },
  })
}
