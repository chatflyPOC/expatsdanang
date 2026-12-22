import type { Metadata } from 'next'
import { connection } from 'next/server'
import { pageMetadata } from '@/lib/seo'
import { getPackage } from '@/lib/advertise'
import { GuideForm } from '@/components/advertise/GuideForm'
import { OrderSummary } from '@/components/advertise/FormParts'
import { FormPageShell } from '@/components/advertise/FormPageShell'

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'Submit a Sponsored Guide',
    description: 'Publish a sponsored guide in the Expats Da Nang Guides section.',
    path: '/advertise/guide',
  }),
  robots: { index: false, follow: true },
}

const ACCEPTED = [
  'Specific facts: prices, steps, timings, documents.',
  'Written from experience, in plain English.',
  'Your business mentioned where it helps — not in every paragraph.',
]

export default async function GuideFormPage() {
  // Rendered per request: the price has to be right the day the promo ends.
  await connection()
  const pkg = getPackage('guide')
  return (
    <FormPageShell
      crumb="Sponsored guide"
      title="Submit a sponsored guide"
      intro={
        <p>
          Write about something you know well that expats in Da Nang need to understand. We publish it in
          the Guides section, labelled as sponsored, with your name and a link to your business.
        </p>
      }
      aside={
        <OrderSummary pkg={pkg}>
          <div className="mt-6 rounded-2xl bg-[#FBFAF6] border border-[#EFECE4] p-4">
            <p className="text-sm font-bold text-[#0E1E2B] mb-2">What makes a guide get accepted</p>
            <ul className="space-y-1.5 text-sm leading-snug text-[#3E4E59] list-disc pl-4 marker:text-[#9AA5AD]">
              {ACCEPTED.map((line) => <li key={line}>{line}</li>)}
            </ul>
          </div>
        </OrderSummary>
      }
    >
      <GuideForm pkg={pkg} />
    </FormPageShell>
  )
}
