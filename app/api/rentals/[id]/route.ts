import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { PUBLIC_COLUMNS } from '@/types/housing'

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  const supabase = createAdminClient()

  const { data, error } = await supabase
    .from('housing_listings')
    .select(PUBLIC_COLUMNS)
    .eq('id', id)
    .in('status', ['available', 'pending'])
    .single()

  if (error || !data) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 })
  }

  // Increment view_count asynchronously (fire-and-forget, never blocks response)
  supabase.rpc('increment_view_count', { listing_id: id }).then(() => {})

  return NextResponse.json({ listing: data })
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

/**
 * Counts one view of a listing, sent by the listing page from the browser
 * (components/rentals/ViewBeacon.tsx). The page used to count while rendering;
 * it is ISR-cached now, so it renders about once an hour.
 *
 * Read-then-write, as the page did: the `increment_view_count` function the GET
 * above calls does not exist in the database. Two simultaneous views can count
 * as one, which is acceptable for an admin-only popularity hint.
 */
export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params
  if (!UUID.test(id)) return new NextResponse(null, { status: 400 })

  const supabase = createAdminClient()
  const { data } = await supabase
    .from('housing_listings')
    .select('view_count')
    .eq('id', id)
    .in('status', ['available', 'pending'])
    .single()
  if (!data) return new NextResponse(null, { status: 404 })

  const current = (data as { view_count: number | null }).view_count ?? 0
  const { error } = await supabase
    .from('housing_listings')
    .update({ view_count: current + 1 })
    .eq('id', id)
  if (error) {
    console.error('[rentals] view count:', error.message)
    return new NextResponse(null, { status: 500 })
  }
  return new NextResponse(null, { status: 204 })
}
