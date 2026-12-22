import { getGuide } from '@/lib/guides'
import { guideMetadata } from '@/lib/seo'
import { GuideLayout, FaqJsonLd } from '@/components/guide/GuideLayout'
import {
  Section, Lead, KeyTakeaways, CompareCards, DataTable, DoDont, Callout, FAQ,
} from '@/components/guide/parts'

const meta = getGuide('healthcare-da-nang')!

export const metadata = guideMetadata('healthcare-da-nang', {
  title: 'Healthcare in Da Nang: Hospitals, Clinics & Insurance',
  description:
    'Hospitals and clinics in Da Nang with English-speaking staff: addresses, phone numbers, 24-hour emergency care, consultation prices and the insurance expats need.',
})

const FAQS = [
  {
    q: 'Where do expats go when they get sick?',
    a: 'Family Medical Practice for a GP visit in English, and Vinmec, Hoan My or Family Hospital for specialists, scans and hospital stays. Vinmec and Hoan My have 24-hour emergency departments. For a cold or an upset stomach, a pharmacy is usually enough.',
  },
  {
    q: 'Is healthcare in Da Nang good?',
    a: 'For routine and moderate care, yes. For complex or critical conditions some expats travel to Ho Chi Minh City, Bangkok or Singapore, which is why cover for medical evacuation matters.',
  },
  {
    q: 'Do I need health insurance?',
    a: 'Yes. Intensive care at Vinmec is listed at 6.6–7 million VND ($250–270) a day, and an air ambulance can cost up to about $50,000. At a minimum carry a travel policy that covers Vietnam and motorbike use. For longer stays, an international health policy is worth it.',
  },
  {
    q: 'Can I just buy medication at a pharmacy?',
    a: 'For everyday medicines, yes. Antibiotics and other prescription drugs legally need a prescription, even though some pharmacies are relaxed about it. Bring the generic name of anything you take regularly, because brand names differ here.',
  },
  {
    q: 'What do I do in an emergency?',
    a: 'Call 115 for an ambulance. Operators mostly speak Vietnamese, so have someone local call if you can. In the city a taxi straight to Vinmec (30 Thang 4 Street) or Hoan My (291 Nguyen Van Linh) is often faster. Keep your insurance details and a note of allergies on your phone.',
  },
]

export default function HealthcareGuide() {
  return (
    <>
      <FaqJsonLd items={FAQS} />
      <GuideLayout
        meta={meta}
        checklist={{
          title: 'Health prep checklist',
          items: [
            'Insurance that covers Vietnam + bikes',
            'Nearest hospital and number saved',
            'Generic names of your medications',
            'Translated note of allergies/conditions',
            'A small first-aid kit at home',
            'Emergency number 115 saved',
          ],
        }}
      >
        <Lead>
          You can see an English-speaking doctor in Da Nang the same day, and at most hospitals it costs less
          than $30. What helps is knowing where to go before you need it. Addresses, phone numbers and prices
          below were checked in December 2026.
        </Lead>

        <Callout variant="info" title="A quick note">
          This is general, practical information for getting oriented — not medical advice. For any health
          concern, see a qualified doctor. In an emergency, go to the nearest hospital or call 115.
        </Callout>

        <KeyTakeaways
          items={[
            'Family Medical Practice is the English-speaking GP clinic, and the most expensive option',
            'Vinmec and Hoan My are full private hospitals with 24-hour emergency departments',
            'A Vinmec consultation is listed at 440,000–690,000 VND ($17–26)',
            'Carry insurance that covers Vietnam, motorbike use, and medical evacuation',
            'In an emergency call 115, or take a taxi: it is often faster within the city',
          ]}
        />

        <Section title="Where to go for what">
          <CompareCards
            items={[
              {
                name: 'International clinics',
                verdict: 'Everyday care',
                color: 'text-[#085041] bg-[#E1F5EE]',
                notes: 'Family Medical Practice has foreign and Vietnamese doctors who work in English, and handles check-ups, vaccinations and minor treatment. It is listed by the British, Australian, French and German authorities. It costs several times more than a private hospital visit.',
              },
              {
                name: 'Private hospitals',
                verdict: 'Serious & inpatient',
                color: 'text-blue-700 bg-blue-50',
                notes: 'Vinmec, Hoan My and Family Hospital cover surgery, specialists, scans and inpatient care, with English support. The usual choice when you need more than a clinic, and good value for a simple consultation too.',
              },
              {
                name: 'Public hospitals',
                verdict: 'Affordable & capable',
                color: 'text-amber-700 bg-amber-50',
                notes: 'Da Nang Hospital, at 124 Hai Phong, handles everything including major emergencies and is very cheap. It is busy and English is limited, so bring a Vietnamese speaker. Ask for the paid service line (khám dịch vụ) for a shorter wait.',
              },
              {
                name: 'Pharmacies',
                verdict: 'Minor issues',
                color: 'text-purple-700 bg-purple-50',
                notes: 'On nearly every block. Good for colds, stomach upsets and everyday medicine. Show the generic name on your phone. If you have a prescription, take a photo of it with you.',
              },
              {
                name: 'Dental clinics',
                verdict: 'Quality & value',
                color: 'text-green-700 bg-green-50',
                notes: 'Many private clinics market to foreigners, and quality varies. Vinmec has a dental department with a consultation at 690,000 VND. For implants or crowns, get a written quote, and ask who does the work and what happens if it fails after you leave.',
              },
            ]}
          />
        </Section>

        <Section title="Addresses and phone numbers">
          <DataTable
            headers={['Hospital or clinic', 'Address', 'Phone']}
            rows={[
              ['Vinmec Da Nang', '30 Thang 4 Street, Hoa Cuong', '0236 3711 111'],
              ['Hoan My Da Nang', '291 Nguyen Van Linh, Thanh Khe', '1800 6381, emergency 0236 3650 950'],
              ['Family Hospital (Gia Dinh)', '73 Nguyen Huu Tho, Hoa Cuong', 'English 0833 632 333, emergency 0236 3632 333'],
              ['Family Medical Practice', '96–98 Nguyen Van Linh, Hai Chau', '0236 3582 699, emergency 0913 917 303'],
              ['Da Nang Hospital (public)', '124 Hai Phong, Hai Chau', 'Ambulance 115'],
            ]}
          />
          <p className="text-xs text-gray-400 mt-3">
            The four hospitals take emergencies day and night. Family Medical Practice answers its emergency line 24/7, but call before going there at night. Numbers change, so check yours once a year.
          </p>
        </Section>

        <Section title="What it costs">
          <DataTable
            headers={['Service', 'Typical cost', 'Notes']}
            rows={[
              ['Public hospital, basic exam', '45,000–80,000 VND ($2–3)', 'Long waits, little English'],
              ['Public hospital, service line', '150,000–300,000 VND ($6–11)', 'Shorter wait, choose your doctor'],
              ['Vinmec, general consultation', '440,000 VND ($17)', 'April 2026 price list'],
              ['Vinmec, specialist or child', '690,000 VND ($26)', 'Tests and medicine extra'],
              ['Family Medical Practice, GP visit', '1–2.8 million VND ($38–107)', 'Reports vary: ask for the price first'],
              ['Vinmec, emergency consultation', '1,800,000 VND ($69)', 'Treatment extra'],
              ['Nomad travel insurance', 'from about $63 / 4 weeks', 'Ages 10–39, price rises with age'],
              ['International health policy', 'from about $180 / month', 'Under 40, 12-month commitment'],
            ]}
          />
        </Section>

        <Section title="Health insurance: what you actually need">
          <Lead>
            Three broad options, depending on how long you&apos;re staying and your risk appetite:
          </Lead>
          <CompareCards
            items={[
              {
                name: 'Travel insurance',
                verdict: 'Short stays',
                color: 'text-amber-700 bg-amber-50',
                notes: 'The cheapest option, for emergencies and not routine care. Confirm that it covers Vietnam and riding a motorbike. Most policies pay for a crash only if you wore a helmet and held a licence for the bike.',
              },
              {
                name: 'International health insurance',
                verdict: 'Long-term',
                color: 'text-[#085041] bg-[#E1F5EE]',
                notes: 'The right choice if you live here. Covers routine care, hospital stays and usually evacuation to another country. Ask whether it pays Vinmec or Hoan My directly or whether you pay first and claim.',
              },
              {
                name: 'Local Vietnamese insurance',
                verdict: 'Budget option',
                color: 'text-blue-700 bg-blue-50',
                notes: 'Cheaper local policies exist and work within Vietnam\'s hospital network. Good value for in-country care, but usually no overseas evacuation — often paired with a small travel policy for that gap.',
              },
            ]}
          />
        </Section>

        <Callout variant="warning" title="Check the motorbike clause">
          The most common insurance shock for expats: a policy that won&apos;t pay for a motorbike accident
          because you weren&apos;t licensed, or because bikes are excluded entirely. If you&apos;ll ride at
          all, read that clause carefully before you buy — it&apos;s the single most likely claim you&apos;ll make.
        </Callout>

        <Section title="Do / don't">
          <DoDont
            good={[
              'Sort insurance before you arrive',
              'Save your nearest hospital in Vietnamese',
              'Keep generic drug names handy',
              'Use international clinics for English care',
              'Carry allergy/condition info on your phone',
            ]}
            bad={[
              'Assuming travel insurance covers bikes',
              'Waiting until you\'re sick to find a clinic',
              'Expecting 115 to answer in English',
              'Bringing only brand drug names',
              'Skipping cover because "care is cheap"',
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
