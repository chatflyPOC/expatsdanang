import { createAdminClient } from '@/lib/supabase/server'
import { DRAFT_TOKEN_RE, ListingDraftData, sanitizeDraftData } from '@/lib/listing-drafts'

export interface PublicListingDraft {
  token: string
  businessName: string
  data: ListingDraftData
  /** The draft has already been sent in as an order. */
  submittedAt: string | null
}

/**
 * The draft behind a link, read with the service role (the table has no
 * public policy). null for a malformed, unknown or archived token, and when
 * the table is missing, so a bad link opens the ordinary empty form.
 */
export async function getListingDraft(token: string | undefined): Promise<PublicListingDraft | null> {
  if (!token || !DRAFT_TOKEN_RE.test(token)) return null
  try {
    const { data, error } = await createAdminClient()
      .from('listing_drafts')
      .select('token, business_name, data, status, submitted_at')
      .eq('token', token)
      .maybeSingle()
    if (error || !data || data.status !== 'active') return null
    return {
      token: data.token,
      businessName: data.business_name,
      data: sanitizeDraftData(data.data),
      submittedAt: data.submitted_at,
    }
  } catch {
    return null
  }
}

/** Remembers which order came from a draft. Never fails the order itself. */
export async function linkDraftToSubmission(token: string, submissionId: string): Promise<void> {
  if (!DRAFT_TOKEN_RE.test(token)) return
  try {
    const { error } = await createAdminClient()
      .from('listing_drafts')
      .update({ submission_id: submissionId, submitted_at: new Date().toISOString() })
      .eq('token', token)
      .is('submission_id', null)
    if (error) console.error('[listing-drafts] link submission:', error.message)
  } catch (error) {
    console.error('[listing-drafts] link submission failed:', error)
  }
}
