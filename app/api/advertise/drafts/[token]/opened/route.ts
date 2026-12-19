import { NextRequest, NextResponse } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import { DRAFT_TOKEN_RE } from '@/lib/listing-drafts'
import { clientIp, rateLimit } from '@/lib/rate-limit'

/**
 * Called by the listing form the first time a draft link is opened in a
 * browser. Sent from the page's script rather than on render, so the link
 * previews Zalo and WhatsApp fetch do not count as the business opening it.
 * Only the first open is kept.
 */
export async function POST(req: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  if (!DRAFT_TOKEN_RE.test(token)) return new NextResponse(null, { status: 404 })
  if (!rateLimit(`draft-open:${clientIp(req.headers)}`, 30, 60 * 60 * 1000)) {
    return new NextResponse(null, { status: 429 })
  }
  try {
    await createAdminClient()
      .from('listing_drafts')
      .update({ opened_at: new Date().toISOString() })
      .eq('token', token)
      .eq('status', 'active')
      .is('opened_at', null)
  } catch {
    // Opens are a hint for the admin; never an error for the business.
  }
  return new NextResponse(null, { status: 204 })
}
