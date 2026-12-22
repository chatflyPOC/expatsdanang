import { getGuide } from '@/lib/guides'
import { guideMetadata } from '@/lib/seo'
import { GuideLayout, FaqJsonLd } from '@/components/guide/GuideLayout'
import {
  Section, Lead, KeyTakeaways, DataTable, CheckList, Callout, FAQ,
} from '@/components/guide/parts'
import { CostCalculator } from '@/components/guide/CostCalculator'

const meta = getGuide('cost-of-living-da-nang')!

export const metadata = guideMetadata('cost-of-living-da-nang', {
  title: 'Cost of Living in Da Nang for Expats: Monthly Budgets',
  description:
    'What it costs to live in Da Nang each month, with prices checked in December 2026: rent, food, electricity, transport and insurance for three budgets, plus a calculator.',
})

const FAQS = [
  {
    q: 'How much do I need per month to live comfortably in Da Nang?',
    a: 'Plan on $1,000–1,400 a month as a single person: a 1-bed apartment near the beach, a mix of local and western food, a rented motorbike, a gym and a social life. Around $650–800 is possible with a simple studio away from the beach and mostly local food. A beachfront apartment and frequent western meals take it past $2,000.',
  },
  {
    q: 'Is Da Nang cheaper than Hanoi or Ho Chi Minh City?',
    a: 'Rent is generally lower than in Ho Chi Minh City for a comparable apartment, while food and transport cost about the same. The gap closes for new beachfront buildings, which are priced for foreigners.',
  },
  {
    q: 'What\'s the single biggest expense?',
    a: 'Rent, then food if you eat western often. A local meal is usually 35,000–60,000 VND ($1.30–2.30), while a sit-down international restaurant is $8–20 a person.',
  },
  {
    q: 'How much does electricity cost?',
    a: 'On the government tariff in force since 1 November 2026, 300 kWh costs about 708,000 VND ($27) before VAT. Many landlords charge a flat 3,500–4,000 VND per kWh instead, which makes the same use about $40–46. Heavy air-conditioning in summer can take the bill to around 2 million VND ($76).',
  },
  {
    q: 'Can I pay for everything by card?',
    a: 'In malls, supermarkets and many cafés, yes. Markets, street food, small shops and most landlords want cash or a bank QR transfer. QR needs a Vietnamese account, which is hard to open on an e-visa, so newcomers should plan on cash.',
  },
]

export default function CostOfLivingGuide() {
  return (
    <>
      <FaqJsonLd items={FAQS} />
      <GuideLayout meta={meta}>
        <Lead>
          Two people on the same Da Nang street can spend $700 and $2,000 a month. Most of the gap comes
          from two choices: how close to the beach they rent, and how often they eat western food.
        </Lead>
        <Lead>
          Below are budgets for three lifestyles, the prices behind them and a calculator for your own
          numbers. Prices were checked in December 2026, at about 26,200 VND to the US dollar.
        </Lead>

        <KeyTakeaways
          items={[
            'Simple local lifestyle: about $650–800 a month',
            'Comfortable expat lifestyle: about $1,000–1,400 a month',
            'Beachfront and mostly western: $2,000 and up',
            'Rent and western food make most of the difference',
            'Bring extra for month one: deposit plus first month of rent',
          ]}
        />

        <Section title="Three realistic monthly budgets">
          <DataTable
            headers={['Category', 'Budget', 'Comfortable', 'Premium']}
            rows={[
              ['Rent', '$230', '$430', '$900'],
              ['Utilities & internet', '$45', '$75', '$120'],
              ['Food & drink', '$190', '$340', '$600'],
              ['Transport', '$75', '$110', '$160'],
              ['Social & fun', '$60', '$150', '$300'],
              ['Health insurance', '$65', '$65', '$180'],
              ['Total / month', '≈ $665', '≈ $1,170', '≈ $2,260'],
            ]}
          />
          <p className="text-xs text-gray-400 mt-3">
            Our estimates for a single person, in USD. Budget: a studio away from the beach and a semi-automatic bike. Comfortable: a 1-bed near An Thuong and an automatic scooter. Premium: a beachfront apartment. A couple sharing usually spends 50–70% more than one person, not double.
          </p>
        </Section>

        <Section title="Build your own estimate" id="calculator">
          <Lead>
            Adjust the options to match your lifestyle and see a live monthly estimate:
          </Lead>
          <CostCalculator />
          <p className="text-xs text-gray-400 mt-3">
            These are estimates. Your real costs will move with the season, your habits and the exchange rate.
          </p>
        </Section>

        <Section title="Where the money actually goes">
          <Lead>The prices behind the table:</Lead>
          <CheckList
            items={[
              'A local meal such as pho, mi quang or com tam is about 35,000–60,000 VND ($1.30–2.30). A meal for two at a mid-range restaurant is around 500,000 VND ($19).',
              'International restaurants run $8–20 a person, and imported groceries add up the same way.',
              'A cappuccino is about 45,000 VND ($1.70). Vietnamese coffee at a local café costs less.',
              'Electricity is the bill that surprises people. The government tariff has had five steps since November 2026, from 1,901 to 3,844 VND per kWh before VAT. Get your rate written into the lease.',
              'Petrol is about 18,000 VND a litre (December 2026), so a full scooter tank is $3–4.',
              'A gym is $20–50 a month and a coworking hot desk $80–155, depending on the space.',
            ]}
          />
        </Section>

        <Section title="What to bring for the first month">
          <Lead>
            Most landlords ask for one month&apos;s rent as a deposit plus the first month up front. For a
            $430 apartment that is $860 on day one, before a week or two of hotel while you look. Having
            $2,000–3,000 available for the first month keeps you from taking the first place you see.
          </Lead>
        </Section>

        <Callout variant="tip" title="The fastest way to cut your budget">
          Move a few streets back from the beach and eat local on weekdays. Going from the premium column to
          the comfortable one on rent and food alone saves about $730 a month. A 6 or 12-month lease
          usually brings the rent down further.
        </Callout>

        <Section title="Frequently asked questions">
          <FAQ items={FAQS} />
        </Section>
      </GuideLayout>
    </>
  )
}
