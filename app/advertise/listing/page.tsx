import Link from 'next/link'
import type { Metadata } from 'next'
import { InfoIcon } from '@/components/icons'
import { pageMetadata } from '@/lib/seo'
import { getPackage } from '@/lib/advertise'
import { getListingDraft } from '@/lib/listing-drafts-server'
import { ListingForm } from '@/components/advertise/ListingForm'
import { OrderSummary } from '@/components/advertise/FormParts'
import { FormPageShell } from '@/components/advertise/FormPageShell'

export const metadata: Metadata = {
  ...pageMetadata({
    title: 'List Your Business — Expat Directory',
    description: 'Add your business to the Expats Da Nang directory.',
    path: '/advertise/listing',
  }),
  // A form, not content: /advertise is the page that should rank.
  robots: { index: false, follow: true },
}

export default async function ListingFormPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  // ?draft=<token>: a listing the team started, for the business to finish.
  const { draft: rawToken } = await searchParams
  const token = typeof rawToken === 'string' ? rawToken : undefined
  const draft = await getListingDraft(token)
  const pkg = getPackage('listing')
  const deadLink = !!token && !draft

  if (draft?.submittedAt) {
    return (
      <FormPageShell
        crumb="Directory listing"
        title={`${draft.businessName} is already sent`}
        intro={
          <p>
            This listing was sent to us on{' '}
            {new Date(draft.submittedAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}.
            The confirmation email has a link to your order and its payment code. To change something,
            reply to that email.
          </p>
        }
        aside={<OrderSummary pkg={pkg} />}
      >
        <Link
          href="/advertise/listing"
          className="inline-flex font-semibold text-[#0F6E56] underline decoration-[#B6E5D4] decoration-2 underline-offset-[6px] hover:decoration-[#0F6E56]"
        >
          List a different business
        </Link>
      </FormPageShell>
    )
  }

  return (
    <FormPageShell
      crumb="Directory listing"
      title={draft ? `Finish your listing for ${draft.businessName}` : 'List your business'}
      intro={
        <>
          <p>
            {draft
              ? 'Most of it is filled in. Check it, add what is missing, and you will get a QR code to pay. We publish the listing once the payment arrives.'
              : 'Fill this in once. After you submit you will get a QR code to pay, and we publish the listing once the payment arrives.'}
          </p>
          {deadLink && (
            <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-[#E7E4DC] bg-white px-4 py-3 text-[15px] text-[#3E4E59]">
              <InfoIcon size={18} className="shrink-0 mt-0.5 text-[#5B6B76]" />
              This draft link is no longer active. You can still fill in the form below, or message us for a new link.
            </p>
          )}
        </>
      }
      aside={<OrderSummary pkg={pkg} />}
    >
      <ListingForm
        pkg={pkg}
        draft={draft ? { token: draft.token, businessName: draft.businessName, data: draft.data } : undefined}
      />
    </FormPageShell>
  )
}
