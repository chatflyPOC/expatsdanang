import type { Metadata } from 'next'
import { pageMetadata } from '@/lib/seo'
import { FormPageShell } from '@/components/advertise/FormPageShell'
import { EventOrderForm } from '@/components/events/EventOrderForm'
import { EVENT_MIN_LEAD_HOURS, EVENT_REVIEW_TIME } from '@/lib/events'

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'List Your Event',
    description: 'Show your event to foreigners living in Da Nang.',
    path: '/advertise/event',
  }),
  // A form, not content: /advertise and /events are the pages that should rank.
  robots: { index: false, follow: true },
}

export default async function EventFormPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  const { plan } = await searchParams
  return (
    <FormPageShell
      crumb="Event"
      title="List your event"
      intro={
        <>
          <p>
            Fill it in once, pay by VietQR, and we check and publish within {EVENT_REVIEW_TIME}. Send it at least{' '}
            {EVENT_MIN_LEAD_HOURS} hours before the event starts.
          </p>
          <p lang="vi" className="mt-2 text-[15px] text-[#5B6B76]">
            Nội dung bằng tiếng Anh. Thanh toán chuyển khoản VietQR, không xuất hoá đơn VAT.
          </p>
        </>
      }
    >
      {/* eslint-disable-next-line react-hooks/purity -- a server component, rendered per request */}
      <EventOrderForm initialPlan={plan === 'pass' ? 'pass' : 'date'} renderedAt={Date.now()} />
    </FormPageShell>
  )
}
