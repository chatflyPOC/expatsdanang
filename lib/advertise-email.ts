import { Resend } from 'resend'
import {
  KIND_WORDS, PACKAGES, PAYMENT_ACCOUNT, SubmissionKind,
  describeOrder, formatUsd, formatVnd, reviewTime, transferContent,
} from '@/lib/advertise'
import { EVENT_REVIEW_TIME, dateCount } from '@/lib/events'
import { escapeHtml } from '@/lib/tiptap-render'
import { orderUrl, siteUrl } from '@/lib/advertise-server'

/**
 * Emails for paid submissions. Every value a submitter typed goes through
 * escapeHtml: these are HTML emails, and the business name is user input.
 */

// Lazy: Resend throws at construction without a key, which would break builds.
function getResend() {
  return new Resend(process.env.RESEND_API_KEY || 'placeholder')
}

const FROM_HELLO = 'Expats Da Nang <hello@expatsdanang.com>'
const FROM_NOREPLY = 'Expats Da Nang <noreply@expatsdanang.com>'

export interface OrderEmailData {
  id: string
  code: string
  kind: SubmissionKind
  /** Business, article, event or host name, by kind. */
  title: string
  price_usd: number
  amount_vnd: number
  duration_months: number
  /** Number of dates in an event order. */
  dates?: number
  contact_name: string
  contact_email: string
  contact_phone?: string | null
}

const NO_INVOICE_NOTE =
  'Prices are final: no VAT is added, and we do not issue VAT invoices (không xuất hoá đơn VAT).'

function button(label: string, href: string) {
  return `<p style="margin:24px 0 0;"><a href="${escapeHtml(href)}" style="display:inline-block;background:#1D9E75;color:#fff;text-decoration:none;font-size:14px;font-weight:600;padding:10px 22px;border-radius:20px;">${escapeHtml(label)}</a></p>`
}

function layout(opts: { heading: string; intro: string; body: string; cta?: { label: string; href: string } }) {
  const cta = opts.cta ? button(opts.cta.label, opts.cta.href) : ''
  return `<!DOCTYPE html>
<html lang="en"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#F3F4F6;font-family:Arial,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#F3F4F6;padding:32px 16px;"><tr><td align="center">
<table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;border-radius:12px;overflow:hidden;border:1px solid #E5E7EB;">
  <tr><td style="background:#0A3A5C;padding:20px 24px;">
    <p style="margin:0;color:#fff;font-weight:600;font-size:16px;">${escapeHtml(opts.heading)}</p>
    <p style="margin:2px 0 0;color:#A8D4F0;font-size:12px;">expatsdanang.com</p>
  </td></tr>
  <tr><td style="background:#fff;padding:24px;font-size:14px;line-height:1.6;color:#374151;">
    <p style="margin:0 0 16px;">${opts.intro}</p>
    ${opts.body}
    ${cta}
  </td></tr>
  <tr><td style="background:#F9FAFB;border-top:1px solid #E5E7EB;padding:12px 24px;font-size:12px;color:#9CA3AF;">
    ${escapeHtml(NO_INVOICE_NOTE)}
  </td></tr>
</table></td></tr></table></body></html>`
}

function rows(items: [string, string][]): string {
  return `<table cellpadding="0" cellspacing="0" width="100%" style="font-size:14px;border-collapse:collapse;">${items
    .map(
      ([k, v]) =>
        `<tr style="border-bottom:1px solid #F3F4F6;"><td style="padding:8px 0;color:#6B7280;width:38%;vertical-align:top;">${escapeHtml(k)}</td><td style="padding:8px 0;color:#111827;font-weight:600;">${v}</td></tr>`
    )
    .join('')}</table>`
}

function priceLine(d: OrderEmailData): string {
  return `${formatVnd(d.amount_vnd)} <span style="color:#6B7280;font-weight:400;">(${formatUsd(d.price_usd)})</span>`
}

/**
 * Never throws: the action that triggers an email (payment, publishing) has
 * already happened by then. Returns whether Resend accepted the message.
 */
async function send(to: string, subject: string, html: string, from = FROM_HELLO): Promise<boolean> {
  if (!process.env.RESEND_API_KEY) {
    console.error('[advertise-email] RESEND_API_KEY is not set; not sent:', subject)
    return false
  }
  try {
    const { error } = await getResend().emails.send({ from, to, subject, html })
    if (error) {
      console.error('[advertise-email]', subject, error)
      return false
    }
    return true
  } catch (e) {
    console.error('[advertise-email]', subject, e)
    return false
  }
}

/** To the business: order placed, here is how to pay. */
export async function sendOrderReceived(d: OrderEmailData) {
  const pkg = PACKAGES[d.kind]
  const content = transferContent(d.code, d.kind)
  const body = `
    ${rows([
      ['Order', escapeHtml(d.code)],
      ['Package', `${escapeHtml(pkg.name)} · ${describeOrder(d.kind, d.duration_months, d.dates)}`],
      [KIND_WORDS[d.kind].subject, escapeHtml(d.title)],
      ['Amount', priceLine(d)],
    ])}
    <p style="margin:20px 0 8px;font-weight:600;color:#111827;">Pay by bank transfer</p>
    <p style="margin:0 0 12px;">Open your order page to scan the VietQR code — the amount and message are filled in for you. Or transfer by hand:</p>
    ${rows([
      ['Bank', escapeHtml(PAYMENT_ACCOUNT.bankName)],
      ['Account number', escapeHtml(PAYMENT_ACCOUNT.accountNo)],
      ...(PAYMENT_ACCOUNT.accountName ? [['Account name', escapeHtml(PAYMENT_ACCOUNT.accountName)] as [string, string]] : []),
      ['Amount', formatVnd(d.amount_vnd)],
      ['Message', `<span style="font-family:monospace;">${escapeHtml(content)}</span>`],
    ])}
    <p style="margin:16px 0 0;">Please keep the message exactly as shown, so we can match your payment. ${d.kind === 'event_pass' ? 'Once it arrives we email you a private link where you post your events.' : `Once it arrives we review your submission, usually within ${reviewTime(d.kind)}.`}</p>`
  await send(
    d.contact_email,
    `Your order ${d.code} — ${pkg.name}`,
    layout({
      heading: 'Order received',
      intro: `Hi ${escapeHtml(d.contact_name)}, thanks for your submission.`,
      body,
      cta: { label: 'Open the QR code to pay', href: orderUrl(d.id) },
    })
  )
}

/** To the admin: a new order exists (not paid yet). */
export async function sendOrderAdminAlert(d: OrderEmailData) {
  const pkg = PACKAGES[d.kind]
  const body = rows([
    ['Order', escapeHtml(d.code)],
    ['Package', escapeHtml(pkg.name)],
    [KIND_WORDS[d.kind].subject, escapeHtml(d.title)],
    ['Amount', priceLine(d)],
    ['Transfer message', `<span style="font-family:monospace;">${escapeHtml(transferContent(d.code, d.kind))}</span>`],
    ['Contact', `${escapeHtml(d.contact_name)} · ${escapeHtml(d.contact_email)} · ${escapeHtml(d.contact_phone ?? '')}`],
  ])
  const to = process.env.ADMIN_EMAIL
  if (!to) return
  await send(
    to,
    `[Expats Da Nang] New ${KIND_WORDS[d.kind].thing} order ${d.code} — ${d.title}`,
    layout({
      heading: 'New paid submission (awaiting payment)',
      intro: 'When the transfer reaches the account, mark it paid in the admin Submissions tab.',
      body,
      cta: { label: 'Open admin', href: `${siteUrl()}/admin` },
    }),
    FROM_NOREPLY
  )
}

/** To the business: payment confirmed, in review. */
export async function sendOrderPaid(d: OrderEmailData) {
  await send(
    d.contact_email,
    `Payment received — order ${d.code}`,
    layout({
      heading: 'Payment received',
      intro: `Hi ${escapeHtml(d.contact_name)}, we received ${formatVnd(d.amount_vnd)} for order ${escapeHtml(d.code)}.`,
      body: `<p style="margin:0;">Your ${KIND_WORDS[d.kind].thing} “${escapeHtml(d.title)}” is now in review. We usually publish within ${reviewTime(d.kind)} and will email you the link.</p>`,
      cta: { label: 'View your order', href: orderUrl(d.id) },
    })
  )
}

export type PublishedEmailData = OrderEmailData & { public_path: string; expires_at: string | null }

/** Subject and HTML of the approval email, separate from sending so it can be previewed. */
export function orderPublishedEmail(d: PublishedEmailData) {
  if (d.kind === 'event') return eventPublishedEmail({ ...d, order: d.code })
  const until = d.expires_at
    ? new Date(d.expires_at).toLocaleDateString('en-GB', {
        day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh',
      })
    : 'No end date'
  const url = `${siteUrl()}${d.public_path}`
  const { subject, thing } = KIND_WORDS[d.kind]
  const title = escapeHtml(d.title)
  const where = d.kind === 'listing'
    ? 'in the Expats Da Nang directory'
    : 'as a sponsored guide in the Expats Da Nang guides section'
  const corrections = d.kind === 'listing'
    ? 'opening hours, phone number, photos or anything else'
    : 'a fact, a link or a typo'

  const body = `
    ${rows([
      [subject, title],
      ['Link', `<a href="${escapeHtml(url)}" style="color:#1AA5D8;word-break:break-all;">${escapeHtml(url)}</a>`],
      ['Online until', escapeHtml(until)],
      ['Order', escapeHtml(d.code)],
    ])}
    ${button(`View your ${thing}`, url)}
    <p style="margin:24px 0 0;">Thank you for choosing Expats Da Nang. ${d.kind === 'listing' ? `We're glad to have ${title} on the site` : "We're glad to publish your guide"}, and we hope it brings you new customers from the expat community here.</p>
    <p style="margin:12px 0 0;">Feel free to share the link with your customers or on your social pages. If ${corrections} needs updating, just reply to this email and we'll fix it.</p>
    <p style="margin:20px 0 0;">Thanks again,<br>The Expats Da Nang team</p>`

  return {
    subject: `Approved: “${d.title}” is now live on Expats Da Nang`,
    html: layout({
      heading: `Your ${thing} is approved`,
      intro: `Hi ${escapeHtml(d.contact_name)}, good news: we've reviewed and approved your ${thing} “${title}”. It is now live ${where}.`,
      body,
    }),
  }
}

/** To the business: approved and live, with the link. Returns whether it was sent. */
export async function sendOrderPublished(d: PublishedEmailData) {
  const { subject, html } = orderPublishedEmail(d)
  return send(d.contact_email, subject, html)
}

/** To the business: declined, with the reason. */
export async function sendOrderRejected(d: OrderEmailData & { note: string; wasPaid: boolean }) {
  const refund = d.wasPaid
    ? `<p style="margin:16px 0 0;">You paid for this order, so we will refund ${formatVnd(d.amount_vnd)} in full to the account it came from. If you would rather fix the issue and resubmit, reply to this email instead.</p>`
    : ''
  await send(
    d.contact_email,
    `About your order ${d.code}`,
    layout({
      heading: 'Submission not approved',
      intro: `Hi ${escapeHtml(d.contact_name)}, we could not publish “${escapeHtml(d.title)}”.`,
      body: `<p style="margin:0;white-space:pre-line;"><strong>Reason:</strong> ${escapeHtml(d.note)}</p>${refund}`,
      cta: { label: 'View your order', href: orderUrl(d.id) },
    })
  )
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------

interface EventEmailData {
  title: string
  contact_name: string
  contact_email: string
}

/** For a single paid event (with its order code) and for one posted from a year pass. */
function eventPublishedEmail(d: EventEmailData & { public_path: string; order?: string }) {
  const url = `${siteUrl()}${d.public_path}`
  const title = escapeHtml(d.title)
  return {
    subject: `Approved: “${d.title}” is now on Expats Da Nang`,
    html: layout({
      heading: 'Your event is approved',
      intro: `Hi ${escapeHtml(d.contact_name)}, “${title}” is now in the Expats Da Nang events calendar.`,
      body: `
        ${rows([
          ['Event', title],
          ['Link', `<a href="${escapeHtml(url)}" style="color:#1AA5D8;word-break:break-all;">${escapeHtml(url)}</a>`],
          ...(d.order ? [['Order', escapeHtml(d.order)] as [string, string]] : []),
        ])}
        ${button('View your event', url)}
        <p style="margin:24px 0 0;">It leaves the calendar by itself after the last date. If the time or place changes, or it fills up or is cancelled, ${d.order ? 'reply to this email and we will update it.' : 'change it from your year pass page.'}</p>
        <p style="margin:20px 0 0;">Thank you,<br>The Expats Da Nang team</p>`,
    }),
  }
}

export async function sendPassEventPublished(d: EventEmailData & { public_path: string; edit?: boolean }) {
  const mail = eventPublishedEmail(d)
  return send(d.contact_email, d.edit ? `Your changes to “${d.title}” are live` : mail.subject, mail.html)
}

/** The pass is active. The link in this email is the only key to it. */
export async function sendPassActivated(d: OrderEmailData & { public_path: string; expires_at: string; uses: number }) {
  const until = new Date(d.expires_at).toLocaleDateString('en-GB', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Asia/Ho_Chi_Minh',
  })
  return send(
    d.contact_email,
    'Your event year pass is active',
    layout({
      heading: 'Your year pass is active',
      intro: `Hi ${escapeHtml(d.contact_name)}, we received ${formatVnd(d.amount_vnd)} for order ${escapeHtml(d.code)}.`,
      body: `
        ${rows([
          ['Host', escapeHtml(d.title)],
          ['Dates', `${d.uses}, one for each date of an event`],
          ['Valid until', escapeHtml(until)],
        ])}
        <p style="margin:20px 0 0;">Post, edit and cancel events from the page below. There is no password: anyone with this link can use your dates, so keep this email.</p>`,
      cta: { label: 'Open your year pass', href: `${siteUrl()}${d.public_path}` },
    })
  )
}

export async function sendPassEventRejected(d: EventEmailData & { note: string; dates: number; pass_path: string }) {
  return send(
    d.contact_email,
    `About your event “${d.title}”`,
    layout({
      heading: 'Event not approved',
      intro: `Hi ${escapeHtml(d.contact_name)}, we could not publish “${escapeHtml(d.title)}”.`,
      body: `<p style="margin:0;white-space:pre-line;"><strong>Reason:</strong> ${escapeHtml(d.note)}</p>
        <p style="margin:16px 0 0;">Your year pass has its ${dateCount(d.dates)} back. To try again, open your pass and choose “Copy as new”.</p>`,
      cta: { label: 'Open your year pass', href: `${siteUrl()}${d.pass_path}` },
    })
  )
}

/** To the admin: a pass holder posted or changed an event. */
export async function sendEventReviewAlert(d: { title: string; host: string; first: string; edit: boolean }) {
  const to = process.env.ADMIN_EMAIL
  if (!to) return
  await send(
    to,
    `[Expats Da Nang] ${d.edit ? 'Changed event' : 'New event'} to review — ${d.title}`,
    layout({
      heading: d.edit ? 'A host changed an event' : 'A new event is waiting',
      intro: `Hosts are promised an answer within ${EVENT_REVIEW_TIME}.`,
      body: rows([
        ['Event', escapeHtml(d.title)],
        ['Host', escapeHtml(d.host)],
        ['First date', escapeHtml(d.first)],
      ]),
      cta: { label: 'Open admin', href: `${siteUrl()}/admin` },
    }),
    FROM_NOREPLY
  )
}
