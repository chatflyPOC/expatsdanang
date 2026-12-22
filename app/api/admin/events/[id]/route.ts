import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin } from '@/lib/advertise-server'
import { sendPassEventPublished, sendPassEventRejected } from '@/lib/advertise-email'
import { editorialEventSchema, eventSchema, toDateRows, toEventRow } from '@/lib/event-form'
import { eventPath } from '@/lib/events'
import { passPath, revalidateEvents, type PendingChanges } from '@/lib/events-server'

/**
 * Admin actions on an event. Approving sends back the `updated_at` the admin
 * was looking at: if the host edited the event in the meantime, nothing is
 * published that nobody has read.
 */

const requestSchema = z.discriminatedUnion('action', [
  z.object({ action: z.literal('publish'), seen: z.string() }),
  z.object({ action: z.literal('reject'), note: z.string().trim().min(1, 'Write the reason the host will see') }),
  z.object({ action: z.literal('apply_changes'), seen: z.string() }),
  z.object({ action: z.literal('discard_changes') }),
  z.object({ action: z.literal('hide') }),
  z.object({ action: z.literal('show') }),
  z.object({ action: z.literal('date'), date_id: z.uuid(), set: z.enum(['full', 'open', 'cancelled', 'scheduled']) }),
  // Checked again below, against the schema for the event's source.
  z.object({ action: z.literal('update'), data: z.unknown(), date_ids: z.array(z.uuid().nullable()) }),
])

interface EventRow {
  id: string
  slug: string
  title: string
  source: 'host' | 'editorial'
  status: string
  pending_changes: PendingChanges | null
  event_dates: { id: string }[]
  event_passes: { token: string; contact_name: string; contact_email: string } | null
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin()
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status })

  const { id } = await params
  const parsed = requestSchema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 })
  const input = parsed.data

  const supabase = createAdminClient()
  const { data, error: loadError } = await supabase
    .from('events')
    .select('id, slug, title, source, status, pending_changes, event_dates(id), event_passes(token, contact_name, contact_email)')
    .eq('id', id)
    .maybeSingle()
  if (loadError || !data) return NextResponse.json({ error: 'Event not found' }, { status: 404 })
  const event = data as unknown as EventRow
  const pass = event.event_passes

  const conflict = () =>
    NextResponse.json({ error: 'This event changed in the meantime. Reload and look again.' }, { status: 409 })
  const done = (emailed?: boolean) => {
    revalidateEvents()
    return NextResponse.json({ ok: true, emailed })
  }
  /** Updates the row only while `match` still holds; false if it no longer does. */
  async function updateIf(match: Record<string, string>, patch: Record<string, unknown>): Promise<boolean> {
    const { data: rows, error } = await supabase.from('events').update(patch).match({ id, ...match }).select('id')
    if (error) throw error
    return !!rows?.length
  }

  try {
    switch (input.action) {
      case 'publish': {
        const ok = await updateIf(
          { status: 'pending', updated_at: input.seen },
          { status: 'published', published_at: new Date().toISOString() }
        )
        if (!ok) return conflict()
        return done(pass ? await sendPassEventPublished({ ...pass, title: event.title, public_path: eventPath(event.slug) }) : undefined)
      }

      case 'reject': {
        const { data: ok, error } = await supabase.rpc('reject_event', { p_id: id, p_note: input.note })
        if (error) throw error
        if (!ok) return conflict()
        return done(pass
          ? await sendPassEventRejected({
              ...pass, title: event.title, note: input.note, dates: event.event_dates.length, pass_path: passPath(pass.token),
            })
          : undefined)
      }

      case 'apply_changes': {
        const changes = event.pending_changes
        if (!changes) return conflict()
        // Clearing first claims the change, so two clicks cannot both apply it.
        if (!(await updateIf({ updated_at: input.seen }, { pending_changes: null }))) return conflict()
        const { error } = await supabase.rpc('update_event', { p_id: id, p_event: changes.event, p_dates: changes.dates })
        if (error) {
          await supabase.from('events').update({ pending_changes: changes }).eq('id', id)
          throw error
        }
        return done(pass
          ? await sendPassEventPublished({ ...pass, title: changes.event.title, public_path: eventPath(event.slug), edit: true })
          : undefined)
      }

      case 'discard_changes':
        await updateIf({}, { pending_changes: null })
        return done()

      case 'hide':
        return (await updateIf({ status: 'published' }, { status: 'hidden' })) ? done() : conflict()

      case 'show':
        return (await updateIf({ status: 'hidden' }, { status: 'published' })) ? done() : conflict()

      case 'date': {
        const patch = {
          full: { sold_out: true }, open: { sold_out: false },
          cancelled: { status: 'cancelled' }, scheduled: { status: 'scheduled' },
        }[input.set]
        const { error } = await supabase.from('event_dates').update(patch).eq('id', input.date_id).eq('event_id', id)
        if (error) throw error
        return done()
      }

      case 'update': {
        const form = (event.source === 'editorial' ? editorialEventSchema : eventSchema).safeParse(input.data)
        if (!form.success) {
          const issues = form.error.issues.map((i) => ({ path: ['data', ...i.path].join('.'), message: i.message }))
          return NextResponse.json({ error: issues[0].message, issues }, { status: 400 })
        }
        const { error } = await supabase.rpc('update_event', {
          p_id: id, p_event: toEventRow(form.data), p_dates: toDateRows(form.data, input.date_ids), p_prune: true,
        })
        if (error) throw error
        return done()
      }
    }
  } catch (e) {
    console.error('[admin/events]', e)
    const message = e && typeof e === 'object' && 'message' in e ? String(e.message) : 'Action failed'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}

/** Only for events the team added: a host's event is hidden, so its record stays. */
export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const auth = await requireAdmin()
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status })
  const { id } = await params
  const { data, error } = await createAdminClient()
    .from('events').delete().eq('id', id).eq('source', 'editorial').select('id')
  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (!data.length) return NextResponse.json({ error: 'Only events added by the team can be deleted. Hide this one instead.' }, { status: 409 })
  revalidateEvents()
  return NextResponse.json({ ok: true })
}
