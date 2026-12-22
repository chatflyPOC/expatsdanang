import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ChatIcon, CircleXIcon, ClockIcon, ExternalIcon, VerifiedIcon } from '@/components/icons'
import { clsx } from 'clsx'
import { createAdminClient } from '@/lib/supabase/server'
import {
  KIND_WORDS, PACKAGES, describeOrder, orderTitle, PAYMENT_ACCOUNT, STATUS_LABELS, SubmissionKind, SubmissionStatus,
  formatUsd, formatVnd, reviewTime, transferContent, vietQrImageUrl,
} from '@/lib/advertise'
import { WHATSAPP_NUMBER } from '@/lib/contact'
import { AutoRefresh, CopyButton } from '@/components/advertise/OrderClientBits'

// The status changes when an admin acts, so this must never be served from cache.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Your order',
  robots: { index: false, follow: false },
}

type Order = {
  id: string
  code: string
  kind: SubmissionKind
  status: SubmissionStatus
  price_usd: number
  amount_vnd: number
  duration_months: number
  created_at: string
  paid_at: string | null
  published_at: string | null
  expires_at: string | null
  public_path: string | null
  decision_note: string | null
  payload: { name?: string; title?: string; host_name?: string; dates?: string[] }
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

async function getOrder(id: string): Promise<Order | null> {
  if (!UUID.test(id)) return null
  try {
    const { data } = await createAdminClient()
      .from('submissions')
      // Only what this page shows. The contact details stay out of it: anyone
      // holding the link can open this page.
      .select('id, code, kind, status, price_usd, amount_vnd, duration_months, created_at, paid_at, published_at, expires_at, public_path, decision_note, payload->name, payload->title, payload->host_name, payload->dates')
      .eq('id', id)
      .single()
    if (!data) return null
    const row = data as unknown as Omit<Order, 'payload'> & Order['payload']
    return { ...row, payload: { name: row.name, title: row.title, host_name: row.host_name, dates: row.dates } }
  } catch {
    return null
  }
}

function fmtDate(iso: string | null) {
  return iso ? new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
}

function Steps({ status, isPass }: { status: SubmissionStatus; isPass: boolean }) {
  const reached = {
    submitted: true,
    paid: status === 'paid' || status === 'published',
    published: status === 'published',
  }
  const items = [
    { key: 'submitted', label: 'Submitted' },
    { key: 'paid', label: 'Paid' },
    { key: 'published', label: isPass ? 'Active' : 'Published' },
  ] as const
  return (
    <ol className="flex items-center gap-2 text-xs">
      {items.map((s, i) => (
        <li key={s.key} className="flex items-center gap-2">
          <span className={clsx(
            'flex items-center gap-1 px-2.5 py-1 rounded-full border',
            reached[s.key] ? 'bg-[#E1F5EE] border-[#B6E5D4] text-[#0F6E56]' : 'border-[#E5E7EB] text-gray-400'
          )}>
            {reached[s.key] ? <VerifiedIcon size={12} /> : <ClockIcon size={12} />}
            {s.label}
          </span>
          {i < items.length - 1 && <span className="w-4 h-px bg-[#E5E7EB]" />}
        </li>
      ))}
    </ol>
  )
}

function Row({ label, value, copy, mono }: { label: string; value: string; copy?: boolean; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2.5 border-b border-[#F3F4F6] last:border-0">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="flex items-center gap-1">
        <span className={clsx('text-sm font-semibold text-gray-900 text-right', mono && 'font-mono')}>{value}</span>
        {copy && <CopyButton value={value} label={label} />}
      </span>
    </div>
  )
}

export default async function OrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const order = await getOrder(id)
  if (!order) notFound()

  const pkg = PACKAGES[order.kind]
  const isPass = order.kind === 'event_pass'
  const subject = orderTitle(order.kind, order.payload)
  const { thing } = KIND_WORDS[order.kind]
  const content = transferContent(order.code, order.kind)

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {(order.status === 'pending_payment' || order.status === 'paid') && <AutoRefresh />}

      <p className="text-xs font-semibold uppercase tracking-widest text-[#1D9E75] mb-2">Order {order.code}</p>
      <h1 className="text-2xl sm:text-3xl font-semibold text-gray-900 mb-1">{isPass && order.status === 'published' ? 'Your pass is active' : STATUS_LABELS[order.status]}</h1>
      <p className="text-gray-500 mb-5">
        {pkg.name}{subject ? ` · ${subject}` : ''}
      </p>
      <Steps status={order.status} isPass={isPass} />

      {order.status === 'pending_payment' && (
        <section className="mt-8 border border-[#E5E7EB] rounded-2xl p-5 sm:p-6">
          <h2 className="font-semibold text-gray-900 mb-1">Pay by bank transfer</h2>
          <p className="text-sm text-gray-500 mb-5">
            Scan with your banking app — the amount and message are filled in. Quét mã bằng ứng dụng
            ngân hàng, số tiền và nội dung đã được điền sẵn.
          </p>
          <div className="grid sm:grid-cols-[220px_1fr] gap-6 items-start">
            {/* eslint-disable-next-line @next/next/no-img-element -- VietQR renders the code; next/image would only proxy it */}
            <img
              src={vietQrImageUrl(order.amount_vnd, content)}
              alt={`VietQR code: ${formatVnd(order.amount_vnd)} to ${PAYMENT_ACCOUNT.bankName} ${PAYMENT_ACCOUNT.accountNo}`}
              width={220}
              height={250}
              className="w-[220px] h-auto mx-auto rounded-xl border border-[#E5E7EB] bg-white p-2"
            />
            <div>
              <Row label="Bank" value={PAYMENT_ACCOUNT.bankName} />
              <Row label="Account number" value={PAYMENT_ACCOUNT.accountNo} copy mono />
              {PAYMENT_ACCOUNT.accountName && <Row label="Account name" value={PAYMENT_ACCOUNT.accountName} />}
              <Row label="Amount" value={formatVnd(order.amount_vnd)} />
              <Row label="Message" value={content} copy mono />
              <p className="text-xs text-gray-500 mt-3">
                Keep the message exactly as shown so we can match your payment. We confirm transfers by
                hand; this page updates once we have seen yours.
              </p>
            </div>
          </div>
        </section>
      )}

      {order.status === 'paid' && (
        <section className="mt-8 bg-[#f0fdf9] border border-[#B6E5D4] rounded-2xl p-5 sm:p-6">
          <p className="font-semibold text-[#0F6E56] mb-1">Payment received{order.paid_at ? ` on ${fmtDate(order.paid_at)}` : ''}</p>
          <p className="text-sm text-gray-600">
            We are reviewing your {thing} and usually publish within{' '}
            {reviewTime(order.kind)}. You will get an email with the link.
          </p>
        </section>
      )}

      {order.status === 'published' && (
        <section className="mt-8 bg-[#f0fdf9] border border-[#B6E5D4] rounded-2xl p-5 sm:p-6">
          <p className="font-semibold text-[#0F6E56] mb-1">{isPass ? 'Ready to use' : 'Live on Expats Da Nang'}</p>
          <p className="text-sm text-gray-600 mb-4">
            {isPass
              ? `Post and change events from your private page until ${fmtDate(order.expires_at)}. The link is in your email too. Keep it to yourself: anyone who has it can use your dates.`
              : `Published ${fmtDate(order.published_at)} · ${
                  order.kind === 'event' ? 'leaves the calendar after its last date'
                  : order.expires_at ? `stays up until ${fmtDate(order.expires_at)}` : 'no end date'
                }.`}
          </p>
          {order.public_path && (
            <Link
              href={order.public_path}
              className="inline-flex items-center gap-1.5 bg-[#1D9E75] text-white text-sm font-medium px-5 py-2.5 rounded-full hover:bg-[#0F6E56] transition-colors"
            >
              {isPass ? 'Open your year pass' : <>View it on the site <ExternalIcon size={14} /></>}
            </Link>
          )}
        </section>
      )}

      {order.status === 'rejected' && (
        <section className="mt-8 bg-red-50 border border-red-200 rounded-2xl p-5 sm:p-6">
          <p className="font-semibold text-red-700 mb-1 flex items-center gap-1.5"><CircleXIcon size={16} /> Not approved</p>
          {order.decision_note && <p className="text-sm text-gray-700 whitespace-pre-line mb-2">{order.decision_note}</p>}
          {order.paid_at && (
            <p className="text-sm text-gray-600">
              We will refund {formatVnd(order.amount_vnd)} in full to the account you paid from.
            </p>
          )}
        </section>
      )}

      {order.status === 'cancelled' && (
        <section className="mt-8 bg-gray-50 border border-[#E5E7EB] rounded-2xl p-5 sm:p-6">
          <p className="text-sm text-gray-600">
            This order was cancelled. If you already paid, message us and we will sort it out.
          </p>
        </section>
      )}

      <section className="mt-8 border border-[#E5E7EB] rounded-2xl p-5 sm:p-6">
        <h2 className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-2">Order summary</h2>
        <Row label="Package" value={`${pkg.name} · ${describeOrder(order.kind, order.duration_months, order.payload.dates?.length)}`} />
        <Row label="Price" value={`${formatUsd(Number(order.price_usd))} · ${formatVnd(order.amount_vnd)}`} />
        <Row label="Ordered" value={fmtDate(order.created_at)} />
        <p className="text-xs text-gray-400 mt-3">
          No VAT is added, and we do not issue VAT invoices (không xuất hoá đơn VAT).
        </p>
      </section>

      <p className="text-sm text-gray-500 mt-6 flex items-center gap-2">
        <ChatIcon size={15} className="text-[#25D366]" />
        Questions about this order?{' '}
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(`Hi, about my order ${order.code}`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#1AA5D8] hover:underline"
        >
          Message us on WhatsApp
        </a>
      </p>
    </div>
  )
}
