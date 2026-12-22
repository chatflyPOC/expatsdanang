import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { requireAdmin, slugify } from '@/lib/advertise-server'
import { editorialEventSchema, toDateRows, toEventRow } from '@/lib/event-form'
import { eventPath } from '@/lib/events'
import { revalidateEvents, uniqueEventSlug } from '@/lib/events-server'

/** Adds an event the team found itself: free, published at once, source named. */
export async function POST(req: NextRequest) {
  const auth = await requireAdmin()
  if (!auth.ok) return NextResponse.json({ error: auth.error }, { status: auth.status })

  const parsed = editorialEventSchema.safeParse((await req.json().catch(() => null))?.data)
  if (!parsed.success) {
    const issues = parsed.error.issues.map((i) => ({ path: ['data', ...i.path].join('.'), message: i.message }))
    return NextResponse.json({ error: issues[0].message, issues }, { status: 400 })
  }

  try {
    const supabase = createAdminClient()
    const slug = await uniqueEventSlug(supabase, slugify(parsed.data.title))
    const { data, error } = await supabase.rpc('insert_event', {
      p_event: { ...toEventRow(parsed.data), slug, source: 'editorial', status: 'published' },
      p_dates: toDateRows(parsed.data),
    })
    if (error) throw error
    revalidateEvents()
    return NextResponse.json({ id: data, path: eventPath(slug) }, { status: 201 })
  } catch (e) {
    console.error('[admin/events]', e)
    const message = e && typeof e === 'object' && 'message' in e ? String(e.message) : 'Could not save the event'
    return NextResponse.json({ error: message }, { status: 500 })
  }
}
