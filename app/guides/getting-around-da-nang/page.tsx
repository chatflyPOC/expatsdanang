import { getGuide } from '@/lib/guides'
import { guideMetadata } from '@/lib/seo'
import { GuideLayout, FaqJsonLd } from '@/components/guide/GuideLayout'
import {
  Section, Lead, KeyTakeaways, CompareCards, StepList, DataTable, DoDont, Callout, FAQ,
} from '@/components/guide/parts'

const meta = getGuide('getting-around-da-nang')!

export const metadata = guideMetadata('getting-around-da-nang', {
  title: 'Getting Around Da Nang: Motorbike, Grab, Taxi & More',
  description:
    'Getting around Da Nang by motorbike, Grab, Xanh SM and taxi: December 2026 prices, which driving permits are valid, current fines, and how to rent a bike safely.',
})

const FAQS = [
  {
    q: 'Do I legally need a licence to ride a motorbike?',
    a: 'Yes. You need a Vietnamese licence, or an International Driving Permit issued under the 1968 convention carried together with your home motorcycle licence. The 1949 permit issued in the US, Canada, Australia and Japan is not recognised. Riding without a valid licence is fined 2–4 million VND up to 125cc and 6–8 million above that, and your insurance will probably not pay for a crash.',
  },
  {
    q: 'Is Grab cheaper than owning a motorbike?',
    a: 'It is closer than people expect. Two short Grab trips a day come to roughly $80–100 a month, about the same as renting an automatic scooter with petrol. A bike wins if you go out more than that. Without a valid licence, Grab is the better choice whatever the maths.',
  },
  {
    q: 'How safe is the traffic really?',
    a: 'Da Nang is calmer than Hanoi or Saigon, but traffic still flows on different "rules" — go slowly, be predictable, expect bikes from all directions, and always wear a proper helmet. Most expat accidents involve gravel, wet roads, or night-time riding after drinks.',
  },
  {
    q: 'Should I rent or buy a motorbike?',
    a: 'Rent for the first six months or so, because the shop deals with breakdowns. If you stay longer, a used bike at $400–800 pays for itself. Check that the registration card matches the frame and engine numbers before you hand over money.',
  },
  {
    q: 'Can I use Grab from the airport?',
    a: 'Yes. The app shows the pickup point, which is a short walk from the terminal doors. A GrabCar to An Thuong is usually 100,000–150,000 VND ($4–6). From 26 February 2027 Grab adds a 10,000 VND airport fee per pickup. If you would like someone waiting for you, book a transfer.',
  },
]

export default function TransportGuide() {
  return (
    <>
      <FaqJsonLd items={FAQS} />
      <GuideLayout
        meta={meta}
        checklist={{
          title: 'Before you ride',
          items: [
            'A proper helmet that fits',
            '1968 IDP + home motorcycle licence',
            'Grab and Xanh SM installed',
            'Travel/health insurance that covers bikes',
            'Phone holder for navigation',
            'Know your address in Vietnamese',
          ],
        }}
      >
        <Lead>
          Da Nang is flat and compact, and most people get around by motorbike. The airport is about 5 km
          from the beach. You do not have to ride, though: app cars are cheap, and if your licence is not
          valid here they are the sensible choice. Prices below were checked in December 2026.
        </Lead>

        <KeyTakeaways
          items={[
            'An automatic scooter rents for about $90–130 a month, a semi-automatic for $70–100',
            'Grab shows the price before you book and takes foreign cards. Xanh SM is often a little cheaper',
            'Only a 1968 IDP with your home licence, or a Vietnamese licence, is valid',
            'The alcohol limit for riders is zero, with fines from 2 to 10 million VND',
            'Rent if staying under 6 months; buy a used bike if you\'re here long-term',
          ]}
        />

        <Section title="Your options, compared">
          <CompareCards
            items={[
              {
                name: 'Motorbike (rent or own)',
                verdict: 'Best for daily life',
                color: 'text-[#085041] bg-[#E1F5EE]',
                notes: 'The most freedom and the lowest cost per trip if you go out a lot. Automatics (Honda Vision, Air Blade) are easy to ride, and good shops deliver the bike and help when it breaks down. You need a valid licence and you are exposed to traffic and rain.',
              },
              {
                name: 'Grab — bike & car',
                verdict: 'Reliable backup',
                color: 'text-green-700 bg-green-50',
                notes: 'Rides, food and delivery in an English app that takes foreign cards. You see the price before you book. Fares rise at rush hour and in the rain, so compare with Xanh SM.',
              },
              {
                name: 'Taxi (Xanh SM, Mai Linh, Tien Sa)',
                verdict: 'Easy to hail',
                color: 'text-amber-700 bg-amber-50',
                notes: 'Xanh SM runs electric cars you can book in its app, though foreign cards are not always accepted, so carry cash. Mai Linh and Tien Sa are the long-standing metered companies. Insist on the meter.',
              },
              {
                name: 'Bicycle / walking',
                verdict: 'Short hops',
                color: 'text-blue-700 bg-blue-50',
                notes: 'The beach promenade and An Thuong are pleasant on foot or by bike. Fine for local errands, but the heat and distances make it impractical as your only transport.',
              },
              {
                name: 'Private car + driver',
                verdict: 'Trips & comfort',
                color: 'text-purple-700 bg-purple-50',
                notes: 'Hire a car with driver for day trips (Hoi An, Ba Na Hills, Hue) or when you have guests. Booked by the half-day or day — comfortable, air-conditioned, no parking hassle.',
              },
            ]}
          />
        </Section>

        <Section title="What it costs">
          <DataTable
            headers={['Option', 'Typical cost', 'Notes']}
            rows={[
              ['Automatic scooter rental', '$90–130 / month', 'Less on a 3-month deal'],
              ['Semi-automatic rental', '$70–100 / month', 'Honda Wave, Yamaha Sirius'],
              ['Used motorbike to buy', '$400–800', 'Check the registration card'],
              ['Petrol', '75,000–95,000 VND ($3–4) / tank', 'About 18,000 VND a litre'],
              ['GrabBike', '15,000–50,000 VND ($0.60–2)', 'Within the city'],
              ['GrabCar / taxi', '40,000–100,000 VND ($1.50–4)', 'City distances'],
              ['Airport to An Thuong by car', '100,000–150,000 VND ($4–6)', 'Refuse quotes of 300,000 VND'],
            ]}
          />
        </Section>

        <Section title="Renting a motorbike: how it works">
          <StepList
            steps={[
              { title: 'Pick automatic unless you can ride manual', detail: 'Automatics (Honda Vision, Air Blade, Yamaha Janus) are the easiest. Semi-autos and manuals are cheaper but only if you\'re confident.' },
              { title: 'Rent from a verified shop, not a stranger', detail: 'Use a shop other expats recommend. A good one asks to see your licence, because owners are fined 8–10 million VND for handing a bike to someone who cannot legally ride it. Do not leave your passport as a deposit: a copy plus cash is normal.' },
              { title: 'Check the bike before you accept it', detail: 'Test the brakes, lights, horn and indicators. Photograph any scratches. Ask for the registration card and the compulsory third-party insurance certificate, which police can ask to see.' },
              { title: 'Know how to refuel', detail: 'Fill up at proper petrol stations (look for "Petrolimex"). A full scooter tank is around 75,000–95,000 VND and lasts most people about a week. The standard petrol is now sold as E10 RON95.' },
              { title: 'Park in guarded lots', detail: 'Use staffed parking (you\'ll get a ticket) at markets and malls — it costs a few thousand dong and prevents theft or fines.' },
            ]}
          />
        </Section>

        <Callout variant="warning" title="The licence question — read this">
          Look at the cover of your International Driving Permit. If it says 1968, it is valid here together
          with your home motorcycle licence. If it says 1949, it is not, and that covers permits from the US,
          Canada, Australia and Japan. Under Decree 168/2024 riding without a valid licence costs 2–4 million
          VND up to 125cc and 6–8 million above. The bigger risk is an accident your insurer will not pay for.
        </Callout>

        <Section title="Staying safe in the traffic">
          <DoDont
            good={[
              'Wear a proper helmet, always',
              'Ride slowly and predictably',
              'Use mirrors and indicate clearly',
              'Assume others won\'t stop — yield early',
              'Take a Grab home if you drink at all',
            ]}
            bad={[
              'A flimsy "fashion" helmet',
              'Weaving fast through gaps',
              'Riding in flip-flops in the rain',
              'Checking your phone while moving',
              'Riding after even one beer: the limit is zero and police do test',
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
