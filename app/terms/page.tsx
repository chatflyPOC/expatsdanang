import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'
import { PROMO_LAST_DAY } from '@/lib/advertise'
import { LegalPage, COMPANY, type LegalSection } from '@/components/LegalPage'

export const metadata = pageMetadata({
  title: 'Terms of Use',
  description:
    'The terms for using Expats Da Nang: what our listings and guides are, how requests to partners work, rules for reviews and paid listings, and our liability.',
  path: '/terms',
})

const UPDATED = '22 December 2026'

const sections: LegalSection[] = [
  {
    id: 'about',
    heading: 'Who we are',
    body: (
      <p>Expats Da Nang (expatsdanang.com) is operated by <strong>{COMPANY.legalName}</strong> (tax code {COMPANY.taxId}), {COMPANY.address}. By using this site, you agree to these terms. If you don&apos;t agree, please don&apos;t use the site.</p>
    ),
  },
  {
    id: 'what-we-do',
    heading: 'What we do',
    body: (
      <>
        <p>We help foreigners settle in Da Nang. We publish housing and motorbike listings, a business directory and guides, and we connect you with landlords, motorbike owners and service partners who can help with your request.</p>
        <p>Unless we clearly agree otherwise in writing, we are not a party to the rental, booking or service agreement you make with a landlord, owner or partner. That agreement is between you and them.</p>
      </>
    ),
  },
  {
    id: 'listings-and-guides',
    heading: 'Listings, prices and guides',
    body: (
      <>
        <p>We check listings carefully, but prices, availability and details can change after we check them. Confirm everything with the provider before you pay or sign anything. Listings marked as verified were checked by our team. Listings without that mark are shown as the provider supplied them.</p>
        <p>Our guides are general information based on our experience. They are not legal, immigration, tax or financial advice. Rules in Vietnam change often, so check with the relevant authority or a qualified professional before you act on them.</p>
      </>
    ),
  },
  {
    id: 'partners',
    heading: 'Partners and third-party providers',
    body: (
      <p>Landlords, motorbike owners, businesses and partners are independent of us and are responsible for the services they provide. We choose them carefully, but we can&apos;t guarantee their work. If you have a problem with a provider, tell us and we&apos;ll try to help sort it out. Links to other websites are provided for convenience; we don&apos;t control those sites.</p>
    ),
  },
  {
    id: 'your-use',
    heading: 'Using the site',
    body: (
      <>
        <p>When you use the site, please:</p>
        <ul>
          <li>give accurate details in your requests and bookings, and only share other people&apos;s details with their permission;</li>
          <li>not send spam, false requests or fake reviews, or use the forms to advertise;</li>
          <li>not try to break, overload or get around the security of the site;</li>
          <li>not copy our listings, guides or photos in bulk, by scraping or otherwise.</li>
        </ul>
        <p>We may refuse a request or block access when these terms are broken.</p>
      </>
    ),
  },
  {
    id: 'your-content',
    heading: 'Reviews and content you submit',
    body: (
      <>
        <p>When you send us a review, listing, guide or photos, you confirm that they are truthful and that you have the right to share them. You keep ownership of what you submit. You give us permission to publish, edit for length and clarity, and display it on the site and in our marketing about the site.</p>
        <p>We may decline, edit or remove content that is misleading, offensive, unlawful or breaks these terms.</p>
      </>
    ),
  },
  {
    id: 'paid-listings',
    heading: 'Paid listings, events and sponsored guides',
    body: (
      <>
        <p>Businesses can pay to appear in the directory, to post an event or to publish a sponsored guide. The price and duration are shown on the <Link href="/advertise">Advertise</Link> page when you order. A directory listing runs for 12 months. Events are paid for per date, or with a year pass whose unused dates expire after 12 months, and leave the calendar after their last date. Sponsored guides run for 12 months too, except those ordered on or before {PROMO_LAST_DAY}, which have no end date and stay online for as long as the site runs, unless they are removed for breaking these terms.</p>
        <ul>
          <li>Payment is by bank transfer. The price shown is the full amount: no VAT is added, and we do not issue VAT invoices (không xuất hoá đơn VAT).</li>
          <li>We review every submission before publishing. If we don&apos;t publish it, we tell you why. If you have already paid, we refund the full amount to the account it came from; an event posted from a year pass gets its dates back on the pass instead. Or, you can fix the issue and we publish it without another payment.</li>
          <li>Paying does not buy our verified badge. Sponsored guides are labelled as sponsored.</li>
          <li>You are responsible for keeping your listing accurate. We can remove content that turns out to be false or that breaks these terms.</li>
        </ul>
      </>
    ),
  },
  {
    id: 'ip',
    heading: 'Our content',
    body: (
      <p>The site&apos;s design, text, guides and photos (other than those supplied by users and businesses) belong to us or our licensors. You may share links and short quotes with credit, but please don&apos;t republish our content without permission.</p>
    ),
  },
  {
    id: 'liability',
    heading: 'Liability',
    body: (
      <>
        <p>We provide the site &ldquo;as is&rdquo;. We work to keep it accurate and available, but we can&apos;t promise it will always be error-free or online.</p>
        <p>To the extent the law allows, we are not liable for indirect or consequential losses, or for losses caused by landlords, owners, partners or other third parties. Our total liability to you for any claim related to the site is limited to the amount you paid us for the service the claim is about. Nothing in these terms limits any rights you have that can&apos;t be limited by law.</p>
      </>
    ),
  },
  {
    id: 'changes',
    heading: 'Changes to these terms',
    body: (
      <p>We may update these terms as the site changes. When we do, we&apos;ll change the &ldquo;Last updated&rdquo; date at the top. If you keep using the site after a change, you accept the new terms.</p>
    ),
  },
  {
    id: 'law',
    heading: 'Governing law',
    body: (
      <p>These terms are governed by the laws of Vietnam. If a dispute comes up, we&apos;ll first try to resolve it with you directly. If we can&apos;t, it will be handled by the competent courts of Vietnam.</p>
    ),
  },
  {
    id: 'contact',
    heading: 'Contact us',
    body: (
      <p>Questions about these terms? Email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. For how we handle personal data, see our <Link href="/privacy">Privacy Policy</Link>.</p>
    ),
  },
]

export default function TermsPage() {
  return (
    <LegalPage path="/terms"
      title="Terms of Use"
      updated={UPDATED}
      intro={
        <p>
          These terms apply when you browse expatsdanang.com, send us a request, book through the site,
          leave a review or pay for a listing.
        </p>
      }
      sections={sections}
    />
  )
}
