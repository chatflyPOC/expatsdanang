import Link from 'next/link'
import { LegalPage, COMPANY, type LegalSection } from '@/components/LegalPage'
import { authorPath, RESPONSIBLE_EDITOR } from '@/lib/authors'
import { pageMetadata } from '@/lib/seo'
import { VERIFICATION_VALID_MONTHS } from '@/types/directory'

export const metadata = pageMetadata({
  title: 'Editorial Policy',
  description:
    'Who is responsible for what Expats Da Nang publishes, where our guides and listings come from, how paid content is labelled, and how to report a mistake.',
  path: '/editorial-policy',
})

const mail = <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>

const sections: LegalSection[] = [
  {
    id: 'responsible',
    heading: 'Who is responsible',
    body: (
      <>
        <p>
          <Link href={authorPath(RESPONSIBLE_EDITOR)}>{RESPONSIBLE_EDITOR.name}</Link>, founder of Expats Da Nang, is
          responsible for the content on this site. The site is owned and operated by{' '}
          <strong>{COMPANY.legalName}</strong> (tax code {COMPANY.taxId}), {COMPANY.address}.
        </p>
        <p>A guide signed &ldquo;Expats Da Nang Team&rdquo; was prepared by the team rather than by one named writer.</p>
      </>
    ),
  },
  {
    id: 'guides',
    heading: 'Guides',
    body: (
      <>
        <p>
          Our <Link href="/guides">guides</Link> cover practical life in Da Nang: visas, housing, banking, transport and
          healthcare. Where a guide relies on outside sources, it lists them at the end.
        </p>
        <p>
          The &ldquo;Updated&rdquo; date is when the content last changed. A &ldquo;Reviewed&rdquo; date appears only on
          guides that were checked again. Rules and prices in Vietnam change often, so confirm anything important with
          the relevant authority or provider.
        </p>
        <p>Guides are general information, not legal, immigration, tax, medical or financial advice.</p>
      </>
    ),
  },
  {
    id: 'directory',
    heading: 'Directory and verified badges',
    body: (
      <>
        <p>
          A listing in the <Link href="/directory">directory</Link> carries a verified badge only after someone from our
          team has visited or called the business. The badge shows the date of that check and drops off after{' '}
          {VERIFICATION_VALID_MONTHS} months unless we check again.
        </p>
        <p>
          Listings without a badge are compiled from public information or supplied by the owner. If we don&apos;t know
          something, we leave it out.
        </p>
      </>
    ),
  },
  {
    id: 'stories',
    heading: 'Expat stories',
    body: (
      <p>
        <Link href="/stories">Expat stories</Link> feature public TikTok videos by people in Da Nang. The videos belong to
        their creators. We write the summaries, and any opinion of ours is marked &ldquo;Our take&rdquo;.
      </p>
    ),
  },
  {
    id: 'paid-content',
    heading: 'Paid content',
    body: (
      <>
        <p>
          Businesses can <Link href="/advertise">pay for a directory listing or a sponsored guide</Link>. Sponsored guides
          are labelled &ldquo;Sponsored&rdquo;, name the business that wrote them, and mark their links as paid. Paid
          directory listings say that the details come from the owner.
        </p>
        <p>Nobody can buy a verified badge.</p>
      </>
    ),
  },
  {
    id: 'corrections',
    heading: 'Corrections',
    body: (
      <p>
        If something is wrong or out of date, email {mail} with the page address and what should change. We will check it
        and correct the page if needed. Creators and businesses can use the same address to ask for a change or removal.
      </p>
    ),
  },
]

export default function EditorialPolicyPage() {
  return (
    <LegalPage
      path="/editorial-policy"
      title="Editorial Policy"
      updated="22 December 2026"
      intro={<p>How we decide what to publish, who answers for it, and how to tell us when we get something wrong.</p>}
      sections={sections}
    />
  )
}
