import { getGuide } from '@/lib/guides'
import { guideMetadata } from '@/lib/seo'
import { GuideLayout, FaqJsonLd } from '@/components/guide/GuideLayout'
import {
  Section, Lead, KeyTakeaways, CompareCards, StepList, DoDont, CheckList, DataTable, Callout, FAQ,
} from '@/components/guide/parts'

const meta = getGuide('opening-bank-account-da-nang')!

export const metadata = guideMetadata('opening-bank-account-da-nang', {
  title: 'How to Open a Bank Account in Da Nang as a Foreigner',
  description: 'Which banks in Da Nang open accounts for foreigners, what your visa length lets you have, the documents to bring, and what to do if you are on an e-visa.',
})

const FAQS = [
  { q: 'Can I open an account on a tourist visa or e-visa?', a: 'At most banks, expect a no. Timo by BVBank is the clear exception: its own FAQ says a 3-month tourist visa is accepted if it is still valid on the day you register. You get an account for receiving and sending money inside Vietnam, but no card until your visa or residence card has at least a year left.' },
  { q: 'Do I need a Vietnamese address?', a: 'Yes, you will be asked for one. A lease works, and some branches also want proof that your host has registered your stay with the ward police. Ask your landlord for that confirmation before you go.' },
  { q: 'Is a TRC the same as registering my address?', a: 'No, and mixing them up wastes trips to the bank. The Temporary Residence Card (thẻ tạm trú) is issued by immigration and replaces a visa. Temporary residence registration (khai báo tạm trú) is the declaration your landlord or hotel files with the ward police. When a bank asks for a TRC it means the card.' },
  { q: 'Can I open the account online?', a: 'Not as a foreigner at most banks. Your passport and biometrics have to be checked at a branch, even where Vietnamese citizens can sign up in the app.' },
  { q: 'Can I open a USD account?', a: 'Vietcombank, among others, offers accounts in VND or foreign currency. Ask for a "tài khoản ngoại tệ". Moving foreign currency in and out needs supporting documents, so most people only need a VND account for daily life.' },
  { q: 'What if I do not speak Vietnamese?', a: 'Phone ahead and ask for an English-speaking member of staff, or bring a friend who can translate. We can also go with you to the appointment.' },
]

export default function BankAccountGuidePage() {
  return (
    <>
      <FaqJsonLd items={FAQS} />
      <GuideLayout
        meta={meta}
        checklist={{
          title: 'Pre-visit checklist',
          items: [
            'Original passport',
            'Visa or residence card, with months left on it',
            'Vietnamese SIM registered in your own name',
            'Lease and residence registration',
            'Work permit or contract, if you have one',
            'Some cash for the first deposit',
          ],
        }}
      >
        <Lead>
          Whether a bank in Da Nang will open an account for you depends less on the bank than on how long
          your visa or residence card has left. With a residence card it is a simple visit. On a 90-day
          e-visa most branches will say no, though there is one bank that says yes in writing.
        </Lead>
        <Lead>
          This guide sets out what each stay length gets you, which banks to try and what to bring. The bank
          rules below come from the banks&apos; own pages, checked in December 2026.
        </Lead>

        <KeyTakeaways
          title="TL;DR — what decides it"
          items={[
            'A residence card or a visa of a year or more opens almost every door',
            'Techcombank lists a visa or residence card issued for at least 6 months, with 6 months left',
            'On a 90-day e-visa, try Timo by BVBank: account yes, card no',
            'You must go in person, with your original passport and a SIM in your own name',
            'Staying a few months only? A foreign card, cash and Wise will cover you',
          ]}
        />

        <Section title="What your stay length gets you">
          <DataTable
            headers={['What you hold', 'What to expect', 'Where to start']}
            rows={[
              ['Visa-free stay', 'Very unlikely', 'Skip it: use card, cash and Wise'],
              ['90-day e-visa', 'Basic account at Timo, no card', 'Timo by BVBank'],
              ['Visa or TRC with 6–12 months left', 'Account at most banks, card depends on the bank', 'Techcombank, Vietcombank'],
              ['Visa or TRC with 12+ months left', 'Account, debit card and app', 'Any of the banks below'],
            ]}
          />
          <p className="text-xs text-gray-400 mt-3">
            Since 5 January 2026 the State Bank no longer requires foreigners to have 12 months of residence
            left to be issued a card, but a card cannot outlast your permitted stay. Banks can still set
            stricter rules of their own, and some do.
          </p>
        </Section>

        <Section title="Which bank should you choose?">
          <CompareCards
            items={[
              {
                name: 'Timo by BVBank',
                verdict: 'Shorter stays',
                color: 'text-green-700 bg-green-50',
                notes: 'Its FAQ accepts a passport plus a valid visa, with no minimum time left. Register in person, not in the app. With under 90 days left you get a spending account only; cards need a year or more. It does not send money abroad from the app.',
              },
              {
                name: 'Techcombank',
                verdict: 'Residents',
                color: 'text-blue-700 bg-blue-50',
                notes: 'Good English app and popular with expats. Its document list for foreign customers asks for a residence card or visa issued for at least 6 months, with at least 6 months remaining, which rules out an e-visa.',
              },
              {
                name: 'Vietcombank',
                verdict: 'Widest use',
                color: 'text-[#085041] bg-[#E1F5EE]',
                notes: 'State-owned, with a very large ATM network. Its site says foreigners with a valid visa and the documents required by law can open an account, in VND or foreign currency. How a branch reads that varies, so phone first.',
              },
              {
                name: 'BIDV',
                verdict: 'Worth a call',
                color: 'text-amber-700 bg-amber-50',
                notes: 'Also state-owned, and its current account is open to foreign individuals. Reports on whether branches accept short visas conflict. Ask the branch for its document list before you travel across town.',
              },
            ]}
          />
        </Section>

        <Section title="Step-by-step: how to open the account">
          <StepList
            steps={[
              {
                title: 'Get a Vietnamese SIM in your own name',
                detail: 'The bank sends codes to it and may check who it is registered to. Buy it with your passport from a carrier shop or the airport counter, not an already activated SIM from a street stall.',
              },
              {
                title: 'Phone the branch before you go',
                detail: 'Tell them your nationality, visa type and expiry date, then ask three things: will you open an account, will I get a card, and which documents do you need? Branches of the same bank give different answers.',
              },
              {
                title: 'Collect your address papers',
                detail: 'Bring your lease and ask your landlord for proof that your stay is registered with the ward police. This is separate from a residence card.',
              },
              {
                title: 'Go on a weekday morning',
                detail: 'Many branches slow down or close over lunch, and Saturday service is limited. Bring your work permit or contract if you have one, because staff may ask what the account is for.',
              },
              {
                title: 'Do the biometric check and first deposit',
                detail: 'The branch scans your passport and face and links them to the account. Minimum opening deposits are small and differ by bank. Make sure your name is spelled exactly as in your passport.',
              },
              {
                title: 'Test the app before you leave',
                detail: 'Log in, check the language setting, and make a small transfer or scan a QR code while someone can still help.',
              },
            ]}
          />
        </Section>

        <Section title="Common reasons foreigners get turned away">
          <DoDont
            good={[
              'Residence card or long visa in hand',
              'Original passport, plus copies',
              'SIM registered in your own name',
              'Calling the branch first',
              'A clear reason: salary, rent, bills',
              'Updating the bank when you renew your visa',
            ]}
            bad={[
              'Only a visa-free entry stamp',
              'An e-visa at a bank that asks for 6 months',
              'A SIM registered to someone else',
              'No proof of where you live',
              'Assuming every branch follows the same rule',
              'Paying someone who promises an account on any visa',
            ]}
            goodTitle="What works"
            badTitle="Common mistakes"
          />
        </Section>

        <Section title="Getting by without a local account">
          <CheckList
            items={[
              'Cards work in malls, supermarkets, hotels and many cafés. Carry two from different networks.',
              'Markets, street food and small shops run on cash and bank QR codes, so keep dong on you.',
              'Grab accepts foreign cards. Xanh SM is easier with cash or a Vietnamese payment method.',
              'Agree with your landlord how rent is paid before you sign, and get a receipt each time.',
            ]}
          />
        </Section>

        <Section title="Receiving money from abroad">
          <CheckList
            items={[
              'Give the sender your full name as on the account, the account number and the bank\'s SWIFT code.',
              'Money sent to a VND account arrives in dong at the bank\'s own rate. Compare it with Wise first.',
              'The bank may ask what a transfer is for. Keep your contract, payslip or invoice handy.',
              'Sending money out of Vietnam is harder than bringing it in and needs documents, so do not park more here than you need.',
            ]}
          />
        </Section>

        <Callout variant="warning" title="When your visa ends, so may your access">
          Banks tie your account to the documents you showed them. If your visa or passport runs out, cards and
          transfers can stop working. Take the new visa or residence card to the branch as soon as you have it.
        </Callout>

        <Section title="Frequently asked questions">
          <FAQ items={FAQS} />
        </Section>
      </GuideLayout>
    </>
  )
}
