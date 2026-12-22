import { NextRequest, NextResponse, after } from 'next/server'
import { createAdminClient } from '@/lib/supabase/server'
import {
  GUIDE_MAX_IMAGES, GUIDE_MAX_LINKS, GUIDE_MAX_WORDS, GUIDE_MIN_WORDS,
  getPackageForOrder, submissionRequestSchema, usdToVnd,
} from '@/lib/advertise'
import { checkEventDates } from '@/lib/event-form'
import { isSubmissionImage, newOrderCode, submissionImagePrefix } from '@/lib/advertise-server'
import { linkDraftToSubmission } from '@/lib/listing-drafts-server'
import { sendOrderAdminAlert, sendOrderReceived } from '@/lib/advertise-email'
import { renderTiptapDoc } from '@/lib/tiptap-render'
import { clientIp, rateLimit } from '@/lib/rate-limit'

/**
 * Creates a paid-submission order. Nothing here is published: the row waits
 * for the payment to be confirmed and an admin to publish it.
 *
 * The price comes from lib/advertise on the server, never from the request.
 */

type Issue = { path: string; message: string }

function bad(issues: Issue[], status = 400) {
  return NextResponse.json({ error: issues[0]?.message ?? 'Invalid submission', issues }, { status })
}

export async function POST(req: NextRequest) {
  if (!rateLimit(`adv-submit:${clientIp(req.headers)}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'Too many submissions — please try again later.' }, { status: 429 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return bad([{ path: '', message: 'Invalid request' }])
  }

  const parsed = submissionRequestSchema.safeParse(body)
  if (!parsed.success) {
    return bad(parsed.error.issues.map((i) => ({ path: i.path.join('.'), message: i.message })))
  }
  const { kind, contact } = parsed.data

  let payload: Record<string, unknown>
  let title: string
  /** Events are priced per date; everything else is one of itself. */
  let units = 1

  if (parsed.data.kind === 'listing') {
    const data = parsed.data.data
    // Photos must be ones uploaded through our form, not hotlinks to other
    // servers (which break, and which we have no right to show).
    if (!data.images.every(isSubmissionImage)) {
      return bad([{ path: 'data.images', message: 'Please upload photos with the form' }])
    }
    // The rights checkbox is a promise made at submission, not listing data.
    payload = { ...data }
    delete payload.images_rights
    title = data.name
  } else if (parsed.data.kind === 'event') {
    const data = parsed.data.data
    if (data.poster_url && !isSubmissionImage(data.poster_url)) {
      return bad([{ path: 'data.poster_url', message: 'Please upload the poster with the form' }])
    }
    const problem = checkEventDates(data, Date.now(), { isNew: true })
    if (problem) return bad([{ path: 'data.dates', message: problem }])
    payload = { ...data, dates: [...data.dates].sort() }
    title = data.title
    units = data.dates.length
  } else if (parsed.data.kind === 'event_pass') {
    payload = { ...parsed.data.data }
    title = parsed.data.data.host_name
  } else {
    const data = parsed.data.data
    if (!isSubmissionImage(data.cover_image)) {
      return bad([{ path: 'data.cover_image', message: 'Please upload the cover photo with the form' }])
    }
    if (data.author_avatar_url && !isSubmissionImage(data.author_avatar_url)) {
      return bad([{ path: 'data.author_avatar_url', message: 'Please upload the author photo with the form' }])
    }

    const rendered = renderTiptapDoc(data.content_json, { imagePrefix: submissionImagePrefix() })
    const problems: Issue[] = []
    if (rendered.words < GUIDE_MIN_WORDS) {
      problems.push({ path: 'data.content_json', message: `The article has ${rendered.words} words — the minimum is ${GUIDE_MIN_WORDS}.` })
    }
    if (rendered.words > GUIDE_MAX_WORDS) {
      problems.push({ path: 'data.content_json', message: `The article has ${rendered.words} words — the maximum is ${GUIDE_MAX_WORDS}.` })
    }
    if (rendered.links > GUIDE_MAX_LINKS) {
      problems.push({ path: 'data.content_json', message: `Use at most ${GUIDE_MAX_LINKS} links in the article.` })
    }
    if (rendered.images > GUIDE_MAX_IMAGES) {
      problems.push({ path: 'data.content_json', message: `Use at most ${GUIDE_MAX_IMAGES} images in the article.` })
    }
    if (problems.length) return bad(problems)

    payload = { ...data, content_html: rendered.html, word_count: rendered.words }
    delete payload.original_content
    delete payload.sponsored_label
    title = data.title
  }

  const pkg = getPackageForOrder(kind, parsed.data.quoted_usd)
  const priceUsd = pkg.priceUsd * units
  const supabase = createAdminClient()

  // The code is short enough that a collision is possible, if rare; retry on
  // the unique constraint rather than checking first (which would race).
  let inserted: { id: string; code: string } | null = null
  for (let attempt = 0; attempt < 5 && !inserted; attempt++) {
    const { data, error } = await supabase
      .from('submissions')
      .insert({
        code: newOrderCode(),
        kind,
        price_usd: priceUsd,
        amount_vnd: usdToVnd(priceUsd),
        duration_months: pkg.durationMonths,
        payment_method: 'bank-transfer',
        contact_name: contact.contact_name,
        contact_email: contact.contact_email,
        contact_phone: contact.contact_phone,
        payload,
      })
      .select('id, code')
      .single()
    if (!error) {
      inserted = data
    } else if (error.code !== '23505') {
      console.error('[advertise/submissions]', error)
      return NextResponse.json({ error: 'Could not save your submission. Please try again.' }, { status: 500 })
    }
  }
  if (!inserted) {
    return NextResponse.json({ error: 'Could not save your submission. Please try again.' }, { status: 500 })
  }

  const emailData = {
    id: inserted.id,
    code: inserted.code,
    kind,
    title,
    price_usd: priceUsd,
    amount_vnd: usdToVnd(priceUsd),
    duration_months: pkg.durationMonths,
    dates: units,
    ...contact,
  }
  const draftToken = parsed.data.kind === 'listing' ? parsed.data.draft_token : undefined
  if (draftToken) await linkDraftToSubmission(draftToken, inserted.id)

  after(async () => {
    await Promise.allSettled([sendOrderReceived(emailData), sendOrderAdminAlert(emailData)])
  })

  return NextResponse.json({ id: inserted.id, code: inserted.code }, { status: 201 })
}
