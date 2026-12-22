import { NextRequest, NextResponse, after } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/server'
import { isSubmissionImage, slugify } from '@/lib/advertise-server'
import { sendEventReviewAlert } from '@/lib/advertise-email'
import { checkEventDates, eventPromiseSchema, eventSchema, toDateRows, toEventRow } from '@/lib/event-form'
import { dateCount, eventTimes, formatDayLong, vnDay, vnTime } from '@/lib/events'
import { getEventPass, getPassEvents, revalidateEvents, uniqueEventSlug } from '@/lib/events-server'
import { clientIp, rateLimit } from '@/lib/rate-limit'

/**
 * What a year pass holder can do from their private link: post an event, edit
 * one, and mark a date full or cancelled. The token is the only credential, so
 * every action checks that the event belongs to that pass.
 */

const requestSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('create'), data: eventSchema, promise: eventPromiseSchema }),
  z.object({
    action: z.literal('update'),
    event_id: z.uuid(),
    /** Which date row each of data.dates moves. */
    date_ids: z.array(z.uuid()).min(1),
    data: eventSchema,
  }),
  z.object({ action: z.literal('date'), date_id: z.uuid(), set: z.enum(['full', 'open', 'cancelled']) }),
])

type Issue = { path: string; message: string }
const bad = (issues: Issue[], status = 400) =>
  NextResponse.json({ error: issues[0]?.message ?? 'Invalid request', issues }, { status })
const fail = (error: string, status: number) => NextResponse.json({ error }, { status })

export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  // Wide enough for a venue posting a month at once; tokens are far too long to guess.
  if (!rateLimit(`event-pass:${clientIp(req.headers)}`, 120, 60 * 60 * 1000)) {
    return fail('Too many changes at once. Please wait an hour, or message us.', 429)
  }
  const { token } = await params
  let body: unknown
  try {
    body = await req.json()
  } catch {
    return fail('Invalid request', 400)
  }
  const parsed = requestSchema.safeParse(body)
  if (!parsed.success) {
    return bad(parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })))
  }
  const input = parsed.data

  try {
    const pass = await getEventPass(token)
    if (!pass) return fail('This link is not valid.', 404)
    if (pass.status !== 'active') return fail('This year pass is on hold. Message us to sort it out.', 403)
    const supabase = createAdminClient()

    if (input.action === 'date') {
      const { data: row, error } = await supabase
        .from('event_dates')
        .select('id, status, ends_at, events!inner(pass_id)')
        .eq('id', input.date_id)
        .eq('events.pass_id', pass.id)
        .maybeSingle()
      if (error) throw error
      if (!row) return fail('Event date not found', 404)
      if (Date.parse(row.ends_at) <= Date.now()) return fail('This date is over.', 409)
      if (row.status === 'cancelled') return fail('This date is already cancelled.', 409)
      const patch = input.set === 'cancelled' ? { status: 'cancelled' } : { sold_out: input.set === 'full' }
      const { error: saveError } = await supabase.from('event_dates').update(patch).eq('id', input.date_id)
      if (saveError) throw saveError
      revalidateEvents()
      return NextResponse.json({ ok: true })
    }

    const { data } = input
    const existing = input.action === 'update'
      ? (await getPassEvents(pass.id)).find((e) => e.id === input.event_id)
      : undefined
    if (input.action === 'update' && !existing) return fail('Event not found', 404)

    // A poster already on this event (say, one the team uploaded) may stay.
    if (data.poster_url && data.poster_url !== existing?.poster_url && !isSubmissionImage(data.poster_url)) {
      return bad([{ path: 'data.poster_url', message: 'Please upload the poster with the form' }])
    }
    const problem = checkEventDates(data, Date.now(), { isNew: input.action === 'create' })
    if (problem) return bad([{ path: 'data.dates', message: problem }])

    const alert = (edit: boolean) => {
      const first = Math.min(...eventTimes(data.dates, data.start_time, data.end_time).map((t) => t.start))
      after(() => sendEventReviewAlert({
        title: data.title, host: pass.host_name, edit, first: `${formatDayLong(vnDay(first))}, ${vnTime(first)}`,
      }))
    }

    if (input.action === 'create') {
      const { data: result, error } = await supabase.rpc('create_pass_event', {
        p_token: token,
        p_event: { ...toEventRow(data), slug: await uniqueEventSlug(supabase, slugify(data.title)) },
        p_dates: toDateRows(data),
      })
      if (error) throw error
      if (!result.ok) {
        if (result.reason === 'not_enough') {
          return bad([{
            path: 'data.dates',
            message: `You have ${dateCount(result.left)} left and this event needs ${data.dates.length}. Nothing was used.`,
          }], 409)
        }
        return fail(result.reason === 'expired' ? 'This year pass has expired.' : 'This year pass is not active.', 403)
      }
      alert(false)
      return NextResponse.json({ ok: true, left: result.left }, { status: 201 })
    }

    // Editing. Dates are moved, never added or dropped: each was paid for.
    const event = existing!
    if (event.status !== 'pending' && event.status !== 'published') return fail('This event can no longer be edited.', 409)
    const now = Date.now()
    const open = new Set(event.dates.filter((d) => !d.cancelled && d.start > now).map((d) => d.id))
    const ids = input.date_ids
    if (ids.length !== data.dates.length || new Set(ids).size !== ids.length || !ids.every((id) => open.has(id))) {
      return fail('One of these dates has started or was cancelled. Reload the page and try again.', 409)
    }
    const changes = { event: toEventRow(data), dates: toDateRows(data, ids) }

    if (event.status === 'pending') {
      const { error } = await supabase.rpc('update_event', { p_id: event.id, p_event: changes.event, p_dates: changes.dates })
      if (error) throw error
    } else {
      // The published version stays up until an admin has read the new one.
      const { error } = await supabase.from('events').update({ pending_changes: changes }).eq('id', event.id).eq('status', 'published')
      if (error) throw error
    }
    alert(true)
    return NextResponse.json({ ok: true, review: event.status === 'published' })
  } catch (e) {
    console.error('[events/pass]', e)
    return fail('Something went wrong. Please try again.', 500)
  }
}
