import Link from 'next/link'
import { pageMetadata } from '@/lib/seo'
import { LegalPage, COMPANY, type LegalSection } from '@/components/LegalPage'

export const metadata = pageMetadata({
  title: 'Privacy Policy',
  description:
    'What personal data Expats Da Nang collects when you send a request, book a motorbike or list your business, how we use and share it, and how to ask us to delete it.',
  path: '/privacy',
})

const UPDATED = '18 December 2026'

const sections: LegalSection[] = [
  {
    id: 'what-we-collect',
    heading: 'What we collect',
    body: (
      <>
        <p><strong>What you send us.</strong> When you fill in a form on this site, we receive what you type in it:</p>
        <ul>
          <li>Requests for help, housing inquiries and wishlists: your name, how to reach you (WhatsApp, Zalo, Telegram or email, and the number or address), and the details of what you need, such as dates, budget, areas and preferences.</li>
          <li>Motorbike bookings: your name, contact details, rental dates and, if you choose delivery, the delivery address.</li>
          <li>Reviews: the name and place you enter and your review text. These are published on the site.</li>
          <li>Business listings and sponsored guides: your business details, photos, a contact email for receipts, the order code and the amount of your bank transfer.</li>
        </ul>
        <p>Please don&apos;t send us passport numbers, bank details or other sensitive information through the forms. If a service needs documents (for example a visa), we&apos;ll tell you how to share them safely.</p>
        <p><strong>What is collected automatically.</strong> Like most websites, our servers record technical data such as your IP address, browser type and the pages you request. We use your IP address to block spam and abuse of our forms. We also use Google Tag Manager, which can load Google Analytics, and Microsoft Clarity, which records how visitors scroll and click so we can see where the site is confusing. These tools set cookies and collect data about your device and how you use the site.</p>
        <p><strong>What stays in your browser.</strong> Your currency and language choice, the listings you save and the guides you have rated are kept in your browser&apos;s local storage. They are not sent to us. A cookie remembers that the chat box has opened once, until you close your browser. Partner and admin accounts use a sign-in cookie.</p>
      </>
    ),
  },
  {
    id: 'how-we-use-it',
    heading: 'How we use it',
    body: (
      <ul>
        <li>To reply to you and handle your request, booking or order.</li>
        <li>To pass your request to the landlord, motorbike owner or service partner who will help you (see below).</li>
        <li>To send you emails about your request or order, such as confirmations, receipts and approval notices.</li>
        <li>To publish reviews and paid listings you have submitted.</li>
        <li>To understand how the site is used and improve it.</li>
        <li>To prevent spam, fraud and abuse, and to meet our legal obligations.</li>
      </ul>
    ),
  },
  {
    id: 'who-we-share-it-with',
    heading: 'Who we share it with',
    body: (
      <>
        <p><strong>Partners who handle your request.</strong> Some requests are handled by vetted local partners, such as landlords, agents, motorbike shops and service providers. They first see your request without your name or contact details. Your contact details are shown only to the one partner who takes on your request.</p>
        <p><strong>Service providers who run the site for us:</strong></p>
        <ul>
          <li>Vercel (website hosting)</li>
          <li>Supabase (database and partner sign-in)</li>
          <li>Google Cloud (photo storage), Google Tag Manager and Google Analytics</li>
          <li>Microsoft Clarity (usage analytics)</li>
          <li>Resend and Zoho (sending and receiving email)</li>
        </ul>
        <p>If you contact us through WhatsApp, Zalo or Telegram, those apps also process your messages under their own privacy policies.</p>
        <p>We may also disclose information when the law requires it, or to protect our users or ourselves from fraud or harm.</p>
        <p><strong>We do not sell your personal data.</strong></p>
      </>
    ),
  },
  {
    id: 'international-transfers',
    heading: 'Where your data is stored',
    body: (
      <p>Our service providers may store and process data on servers outside Vietnam. We use established providers that protect the data they hold.</p>
    ),
  },
  {
    id: 'retention',
    heading: 'How long we keep it',
    body: (
      <p>We keep request, booking and order details for as long as we need them to help you and to keep reasonable business and accounting records. Published reviews and listings stay up until they expire, are removed, or you ask us to take them down. You can ask us to delete your data at any time (see below).</p>
    ),
  },
  {
    id: 'your-choices',
    heading: 'Your rights and choices',
    body: (
      <>
        <p>You can ask us to:</p>
        <ul>
          <li>tell you what personal data we hold about you and give you a copy;</li>
          <li>correct anything that is wrong;</li>
          <li>delete your data, or stop using it for a particular purpose;</li>
          <li>withdraw consent you have given us.</li>
        </ul>
        <p>Email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a> and we will reply within 30 days. We may need to confirm it&apos;s really you first. We may have to keep some records when the law requires it.</p>
        <p>To limit analytics, you can block or delete cookies in your browser settings, or install Google&apos;s <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">Analytics opt-out add-on</a>. The site still works without these cookies.</p>
      </>
    ),
  },
  {
    id: 'security',
    heading: 'Security',
    body: (
      <p>The site uses HTTPS. Access to customer data is limited by role: partners can see only the requests they have taken on, and only our team can see the rest. No system is completely secure, so we can&apos;t guarantee absolute security. If something goes wrong, we&apos;ll act quickly and tell affected users as required by law.</p>
    ),
  },
  {
    id: 'children',
    heading: 'Children',
    body: (
      <p>This site is meant for adults. We don&apos;t knowingly collect personal data from children under 16. If you think a child has sent us their details, contact us and we will delete them.</p>
    ),
  },
  {
    id: 'changes',
    heading: 'Changes to this policy',
    body: (
      <p>We may update this policy as the site changes. When we do, we&apos;ll change the &ldquo;Last updated&rdquo; date at the top.</p>
    ),
  },
  {
    id: 'contact',
    heading: 'Contact us',
    body: (
      <>
        <p>Expats Da Nang is operated by <strong>{COMPANY.legalName}</strong> (tax code {COMPANY.taxId}), {COMPANY.address}.</p>
        <p>For any question about your data, email <a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a>. See also our <Link href="/terms">Terms of Use</Link>.</p>
      </>
    ),
  },
]

export default function PrivacyPage() {
  return (
    <LegalPage path="/privacy"
      title="Privacy Policy"
      updated={UPDATED}
      intro={
        <p>
          This policy explains what personal data Expats Da Nang collects when you use expatsdanang.com,
          what we do with it, who we share it with, and how you can ask us to change or delete it.
        </p>
      }
      sections={sections}
    />
  )
}
