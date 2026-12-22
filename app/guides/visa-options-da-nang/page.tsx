import { getGuide } from '@/lib/guides'
import { guideMetadata } from '@/lib/seo'
import { GuideLayout, FaqJsonLd } from '@/components/guide/GuideLayout'
import {
  Section, Lead, KeyTakeaways, CompareCards, StepList, DoDont, DataTable, Callout, FAQ,
} from '@/components/guide/parts'

const meta = getGuide('visa-options-da-nang')!

export const metadata = guideMetadata('visa-options-da-nang', {
  title: 'Visa Options for Long-Term Stays in Da Nang',
  description:
    'E-visa, 45-day visa exemption, business visa or temporary residence card: what each allows, official fees, overstay fines, and what Da Nang immigration can and cannot extend.',
})

const FAQS = [
  {
    q: 'Can I extend my e-visa without leaving Vietnam?',
    a: 'Plan on no. There is no online extension, and Da Nang immigration does not extend e-visas or visa-exempt stays for individual travellers. You can apply for your next e-visa while you are still in Vietnam, but you have to exit and re-enter for it to start. Any other route goes through a sponsor in Vietnam, and approval is up to immigration.',
  },
  {
    q: 'What is a "visa run" and do I still need one?',
    a: 'A visa run means leaving Vietnam and coming back in on a new e-visa or visa exemption. From Da Nang the usual land route is Lao Bao, on the Laos border; others fly. You need one each time an e-visa runs out. Since September 2026 immigration, border guards and other agencies share entry records in real time, so a long pattern of back-to-back tourist stays is easy for an officer to see.',
  },
  {
    q: 'Do I need a sponsor for a business visa?',
    a: 'Yes. A DN visa has to be requested by an organisation in Vietnam that you have genuine business with. The sponsor, not you, files the request with immigration. Be wary of anyone selling a sponsor you will never deal with: entering or staying for a purpose other than the declared one is fined 20 to 25 million VND.',
  },
  {
    q: 'How long can I realistically stay in Da Nang as an expat?',
    a: 'Up to 90 days at a time on an e-visa. To live here without leaving every three months you need a reason that qualifies for a Temporary Residence Card: a job with a work permit, a Vietnamese spouse or close family, or an investment. Work cards run up to 2 years and family cards up to 3.',
  },
  {
    q: 'What happens if I overstay?',
    a: 'You are fined, and the amount rises with the length of the overstay. Under Decree 282/2025, in force since 15 December 2025, it is 500,000 to 2 million VND for less than 16 days, 5 to 10 million for 16 to 29 days, and up to 40 million for a year or more. Deportation can be added, and an overstay can count against later applications.',
  },
  {
    q: 'Can I work remotely on an e-visa?',
    a: 'An e-visa does not give you the right to work in Vietnam, and there is no digital nomad visa. Working for a Vietnamese employer or client needs a work permit or an exemption. If you plan to work online from Da Nang for months, get advice for your own case instead of relying on what other people get away with.',
  },
]

export default function VisaGuide() {
  return (
    <>
      <FaqJsonLd items={FAQS} />
      <GuideLayout
        meta={meta}
        checklist={{
          title: 'Before you apply',
          items: [
            'Passport valid 6+ months after arrival',
            'Clear scan of the passport photo page',
            'Passport-style photo, white background',
            'Address in Da Nang for the form',
            'The airport or border you will enter and leave by',
            'Card for the US$25 or US$50 fee',
          ],
        }}
      >
        <Lead>
          Vietnam is an easy country to visit for three months and a harder one to live in for three years.
          The e-visa covers the first case well. The second depends on having a job, a family tie or an
          investment that qualifies you for a residence card.
        </Lead>
        <Lead>
          This guide covers the options that matter in Da Nang, the official fees, and what the local
          immigration office will and will not do. Rules and fees were checked in December 2026.
        </Lead>

        <KeyTakeaways
          items={[
            'The e-visa gives up to 90 days: US$25 for single entry, US$50 for multiple entry',
            'Citizens of 24 countries, including the UK, Germany, France, Japan and South Korea, get 45 days without a visa',
            'E-visas and visa-free stays are not extended in Da Nang: plan to leave and re-enter',
            'A business (DN) visa needs a real sponsor in Vietnam and lasts up to a year',
            'Overstay fines went up in December 2025 and now reach 40 million VND',
          ]}
        />

        <Section title="The main visa options, compared">
          <Lead>
            From the shortest commitment to the longest:
          </Lead>
          <CompareCards
            items={[
              {
                name: 'Visa exemption (45 days)',
                verdict: 'Short stays',
                color: 'text-gray-600 bg-gray-100',
                notes: 'Citizens of 24 countries, most of them European plus Japan and South Korea, can stay 45 days without a visa. ASEAN and a few other passports have their own terms, usually 14 to 30 days. You no longer have to wait 30 days between two visa-free entries.',
              },
              {
                name: 'E-visa (up to 90 days)',
                verdict: 'Best for most',
                color: 'text-green-700 bg-green-50',
                notes: 'Open to every nationality, applied for online, single or multiple entry. No sponsor needed. The default for anyone trying out Da Nang. It is not a work visa and it is not extended inside the country.',
              },
              {
                name: 'Business visa (DN1 / DN2)',
                verdict: 'Needs a sponsor',
                color: 'text-blue-700 bg-blue-50',
                notes: 'For people doing business with an organisation in Vietnam, which files the request. The law allows up to 1 year, though many are issued for 3 months. It does not replace a work permit.',
              },
              {
                name: 'Temporary Residence Card (TRC)',
                verdict: 'Living here',
                color: 'text-[#085041] bg-[#E1F5EE]',
                notes: 'Replaces the visa for as long as it is valid. Up to 2 years with a work permit, up to 3 for a spouse or close family, and 3 to 10 for investors depending on the amount. Issued by immigration, not by a landlord.',
              },
            ]}
          />
        </Section>

        <Section title="Official fees">
          <Lead>
            These are the government fees under Circular 28/2026, in force since 1 April 2026. They depend
            on entries and length, not on your nationality.
          </Lead>
          <DataTable
            headers={['Document', 'Government fee', 'Notes']}
            rows={[
              ['E-visa, single entry', 'US$25', 'Up to 90 days'],
              ['E-visa, multiple entry', 'US$50', 'Up to 90 days'],
              ['Multiple-entry visa, 91–180 days', 'US$95', 'Sponsored visas'],
              ['Multiple-entry visa, 181 days – 1 year', 'US$135', 'Sponsored visas'],
              ['Extension of stay', 'US$10', 'Filed by a sponsor'],
              ['TRC, up to 2 years', 'US$145', 'Work permit cards'],
              ['TRC, over 2 and up to 5 years', 'US$155', 'Family and investor cards'],
            ]}
          />
          <p className="text-xs text-gray-400 mt-3">
            Agents add their own charge on top. Ask for the government fee and the service fee as two separate lines.
          </p>
        </Section>

        <Section title="How to apply for the e-visa yourself">
          <StepList
            steps={[
              { title: 'Use only the government portal', detail: 'Apply at evisa.gov.vn. Many sites with similar names are private agencies that charge more for the same visa. Government addresses end in .gov.vn.' },
              { title: 'Upload your photo and passport page', detail: 'You need a scan of the passport photo page and a passport-style photo on a white background. Names and numbers must match the passport exactly: typing mistakes are a common reason for problems at the border.' },
              { title: 'Pick your entry and exit points carefully', detail: 'The e-visa is tied to the airports or border gates you choose on the form. If you may leave by land through Laos, choose that gate, not only Da Nang airport.' },
              { title: 'Choose single or multiple entry', detail: 'Multiple entry costs US$25 more and lets you take side trips within the same 90 days. With single entry, leaving Vietnam ends the visa.' },
              { title: 'Pay, then allow more than three days', detail: 'Processing is officially about 3 working days, but it can take a week or more and public holidays stop the clock. Apply at least two weeks ahead.' },
              { title: 'Print it', detail: 'Download the approved e-visa from the portal, check every detail, and carry a printed copy with your passport.' },
            ]}
          />
        </Section>

        <Section title="Overstay fines since December 2025">
          <Lead>
            Decree 282/2025 replaced the old schedule on 15 December 2025. The jump after 15 days is steep:
          </Lead>
          <DataTable
            headers={['Length of overstay', 'Fine (VND)', 'Roughly in USD']}
            rows={[
              ['Under 16 days', '500,000 – 2 million', '$20 – 75'],
              ['16 to 29 days', '5 – 10 million', '$190 – 380'],
              ['30 to 59 days', '10 – 15 million', '$380 – 575'],
              ['60 to 89 days', '15 – 20 million', '$575 – 765'],
              ['90 to 179 days', '20 – 25 million', '$765 – 955'],
              ['180 days to under 1 year', '25 – 30 million', '$955 – 1,145'],
              ['1 year or more', '30 – 40 million', '$1,145 – 1,525'],
            ]}
          />
          <p className="text-xs text-gray-400 mt-3">
            If illness or a cancelled flight is about to push you over, contact immigration before the date in your passport, not after.
          </p>
        </Section>

        <Section title="Da Nang immigration: where it is and what it does">
          <Lead>
            The immigration office is at 78 Le Loi, Hai Chau. Some older guides, including an earlier
            version of this one, give 7 Tran Quy Cap. That is a different immigration building and not the
            counter where extensions are filed.
          </Lead>
          <Lead>
            The office takes residence card applications and extensions for sponsored visas such as business,
            work, investor and family. It turns away e-visa and visa-exempt visitors who come in alone
            asking for more time. Call before you go: one 2026 listing shows a move to 52 Doi Cung, Cam Le,
            which we could not confirm.
          </Lead>
        </Section>

        <Section title="Moving from short-term to long-term">
          <StepList
            steps={[
              { title: 'Start on an e-visa', detail: 'Use the first 90 days to find housing and decide whether Da Nang suits you. Choose multiple entry if you expect to travel.' },
              { title: 'Make sure your stay is declared', detail: 'Your host has to register you with the ward police, normally within 12 hours of arrival. Ask for proof. You will need it for a residence card, and both sides can be fined if it was never done.' },
              { title: 'Work out what you qualify for', detail: 'A job, a Vietnamese spouse or an investment each has its own visa type. Changing category inside Vietnam is restricted, so ask your employer or a lawyer whether you will have to leave and come back on the new visa.' },
              { title: 'Then apply for the residence card', detail: 'The sponsor files for the TRC once you hold the right visa. The card has to expire at least 30 days before your passport, so renew the passport first if it is running down.' },
            ]}
          />
        </Section>

        <Callout variant="warning" title="Rules change, so check before you pay">
          Vietnam changed its overstay fines, visa fees and data-sharing rules within the last twelve months.
          Confirm the current rule on evisa.gov.vn or with immigration before you book flights around it, and
          never hand your passport to an agent without a written price and a receipt.
        </Callout>

        <Section title="Do / don't">
          <DoDont
            good={[
              'Apply on evisa.gov.vn yourself',
              'Pick multiple entry if you might travel',
              'Apply two weeks or more ahead',
              'Check your landlord has registered you',
              'Keep printed and digital copies',
            ]}
            bad={[
              'Paying a lookalike e-visa site by mistake',
              'Believing anyone who offers to extend an e-visa',
              'Buying a business visa from a company you have no link to',
              'Leaving by a border gate that is not on your e-visa',
              'Staying "just a few days" over',
            ]}
          />
        </Section>

        <Section title="Frequently asked questions">
          <FAQ items={FAQS} />
        </Section>
      </GuideLayout>
    </>
  )
}
