import { getGuide } from '@/lib/guides'
import { guideMetadata } from '@/lib/seo'
import { GuideLayout, FaqJsonLd } from '@/components/guide/GuideLayout'
import {
  Section, Lead, KeyTakeaways, CompareCards, DataTable, DoDont, Callout, FAQ,
} from '@/components/guide/parts'

const meta = getGuide('best-neighborhoods-da-nang-expats')!

export const metadata = guideMetadata('best-neighborhoods-da-nang-expats', {
  title: 'Best Neighborhoods in Da Nang for Expats',
  description:
    'An Thuong, My Khe, Hai Chau, Ngu Hanh Son and Son Tra compared: December 2026 rents, the new ward names since the 2025 merger, and who each area suits.',
})

const FAQS = [
  {
    q: 'Which area is best for digital nomads?',
    a: 'An Thuong. Cafés with good wifi, coworking spaces, western food, gyms and other foreigners are all within walking distance, and My Khe beach is a couple of minutes away.',
  },
  {
    q: 'Where do families with kids tend to live?',
    a: 'Often in the quieter streets behind My Khe or further south around Hoa Hai, where there are more houses and more space. Choose the school first and then look nearby, because school-run traffic matters more than beach distance.',
  },
  {
    q: 'How much should I budget for rent?',
    a: 'In An Thuong, about 7–12 million VND ($270–460) a month for a furnished studio and 9–16 million ($345–610) for a 1-bedroom. Son Tra and Hai Chau can be 20–30% less. New buildings and sea views cost far more: upscale beach apartments ask 20–30 million VND.',
  },
  {
    q: 'Is it better to be near the beach or the river?',
    a: 'The beach side (An Thuong, My Khe) is more relaxed and has most of the expats. The west bank (Hai Chau) is a working Vietnamese city centre, better for markets, hospitals and errands. The two are about 10–15 minutes apart by bike, so try both.',
  },
  {
    q: 'Should I sign a lease before arriving?',
    a: 'No. Book a hotel or short-stay for 1–2 weeks, view places in person, and feel out the area first. Photos hide noise, construction, and how walkable a street really is. We can line up viewings for your arrival week.',
  },
]

export default function NeighborhoodsGuide() {
  return (
    <>
      <FaqJsonLd items={FAQS} />
      <GuideLayout
        meta={meta}
        checklist={{
          title: 'Before you sign a lease',
          items: [
            'View in person (not just photos)',
            'Visit the street at night too',
            'Check water pressure & AC',
            'Get the electricity rate in writing',
            'Ask about the deposit (usually 1 month)',
            'Ask the landlord to register your stay',
          ],
        }}
      >
        <Lead>
          Da Nang is small enough to cross in about 20 minutes, yet where you rent changes daily life a lot.
          A café-lined expat street and a quiet local lane can be a few blocks apart, with hundreds of
          dollars between them in rent.
        </Lead>
        <Lead>
          Here is what the main areas are like to live in, what they cost and who they suit. Rents were
          checked in December 2026.
        </Lead>

        <KeyTakeaways
          items={[
            'An Thuong is the expat hub: walkable, social and by the beach',
            'My Khe north of An Thuong is quieter and more residential',
            'Hai Chau, on the river, is the city centre: markets, hospitals, nightlife',
            'The Marble Mountains area gives you more space for the money',
            'Districts were abolished in July 2025, so leases now use new ward names',
          ]}
        />

        <Section title="The neighborhoods, area by area">
          <CompareCards
            items={[
              {
                name: 'An Thuong',
                verdict: 'Expat hub',
                color: 'text-[#085041] bg-[#E1F5EE]',
                notes: 'Cafés, coworking, western restaurants, bars, gyms and mini-marts in a few walkable blocks, two minutes from My Khe beach. Most newcomers start here. It is easy and social, but it can feel touristy, and landlords often quote foreigners more.',
              },
              {
                name: 'My Khe / Phuoc My',
                verdict: 'Beachside calm',
                color: 'text-blue-700 bg-blue-50',
                notes: 'The same beach just north of An Thuong, with calmer streets one or two blocks back. More long-term residents, and a mix of apartments and houses. Beachfront towers are expensive, while small buildings further in are much cheaper.',
              },
              {
                name: 'Han River / Hai Chau',
                verdict: 'Central & urban',
                color: 'text-purple-700 bg-purple-50',
                notes: 'The city centre on the west bank: Han Market, the bridges, nightlife, offices and most of the hospitals. Best if you want convenience and a Vietnamese city around you rather than an expat street. Older apartments are good value, new river towers are not.',
              },
              {
                name: 'Marble Mountains / Hoa Hai',
                verdict: 'More space',
                color: 'text-amber-700 bg-amber-50',
                notes: 'South along the coast towards Hoi An. Quieter and more spread out, with new apartment blocks and houses. You get more space for your money, but you will need a motorbike or Grab for most things.',
              },
              {
                name: 'Son Tra',
                verdict: 'Local & good value',
                color: 'text-green-700 bg-green-50',
                notes: 'Two different places share the name. The streets between the river and the north end of the beach (Man Thai, Tho Quang) are local, lively and among the best value near the sea. The forested peninsula beyond them is mostly resorts and villas, and hard to live on without transport.',
              },
            ]}
          />
        </Section>

        <Section title="Quick comparison">
          <DataTable
            headers={['Area', 'Studio', '1-bedroom', 'Best for']}
            rows={[
              ['An Thuong', '7–12m VND ($270–460)', '9–16m VND ($345–610)', 'Newcomers, nomads'],
              ['My Khe beachfront', 'Few available', '12–22m VND ($460–840)', 'Sea views, couples'],
              ['Hai Chau', '4–6m VND ($150–230)', '6–10m VND ($230–380)', 'City life, convenience'],
              ['Marble Mountains', '5–8m VND ($190–305)', '8–13m VND ($305–495)', 'Space, new buildings'],
              ['Son Tra', '5–7m VND ($190–265)', '7–10m VND ($265–380)', 'Value near the sea'],
            ]}
          />
          <p className="text-xs text-gray-400 mt-3">
            Typical monthly asking rents in ordinary buildings. English-language listings and new towers often ask 30–100% more for the same area, so compare several sources. A 6 or 12-month lease usually costs less per month.
          </p>
        </Section>

        <Section title="New ward names since July 2025">
          <Lead>
            Da Nang merged with Quang Nam province on 1 July 2025 and its districts were abolished. People,
            apps and listings still use the old names, but your lease and police registration should use the
            new wards. This is where the expat areas ended up:
          </Lead>
          <DataTable
            headers={['Area people talk about', 'Old ward and district', 'Ward now']}
            rows={[
              ['An Thuong', 'My An, Ngu Hanh Son District', 'Ngu Hanh Son'],
              ['Marble Mountains, south coast', 'Hoa Hai, Khue My, Ngu Hanh Son District', 'Ngu Hanh Son'],
              ['My Khe north of An Thuong', 'Phuoc My, Son Tra District', 'An Hai'],
              ['North end of the beach', 'Man Thai, Tho Quang, Son Tra District', 'Son Tra'],
              ['City centre, Han Market', 'Hai Chau, Thach Thang, Hai Chau District', 'Hai Chau'],
              ['South centre, Vinmec hospital', 'Hoa Cuong Bac and Nam, Hai Chau District', 'Hoa Cuong'],
            ]}
          />
        </Section>

        <Callout variant="info" title="Roadworks planned on the beach road">
          The city has proposed widening Vo Nguyen Giap, Truong Sa and Lac Long Quan from four lanes to six,
          with construction pencilled in for 2027 to 2030. If you are signing a long lease facing the beach
          road, ask what is planned outside your building.
        </Callout>

        <Section title="How to choose the right area for you">
          <Lead>A simple way to narrow it down:</Lead>
          <ul className="space-y-2.5 mb-2">
            {[
              'Want it easy and social on day one? → An Thuong.',
              'Here long-term and want calm by the beach? → My Khe / Phuoc My.',
              'Love a buzzing city over the beach? → Hai Chau.',
              'Watching the budget but want the sea close? → Son Tra.',
              'Family, or want a house and more space? → Marble Mountains / Hoa Hai.',
            ].map((line) => (
              <li key={line} className="text-sm text-gray-600 flex items-start gap-2">
                <span className="text-[#1D9E75] mt-0.5">›</span> {line}
              </li>
            ))}
          </ul>
        </Section>

        <Callout variant="tip" title="Start beach-side, then decide">
          If you&apos;re unsure, base yourself in An Thuong for the first month. It&apos;s the easiest place
          to land, meet people and get oriented — and from there you&apos;ll quickly learn whether you want
          to stay or move somewhere quieter or cheaper once you know the city.
        </Callout>

        <Section title="Renting do / don't">
          <DoDont
            good={[
              'View several places in person',
              'Negotiate — listed prices have room',
              'Walk the street at night for noise',
              'Get the lease translated before signing',
              'Pay deposit + rent via traceable transfer',
            ]}
            bad={[
              'Signing a 12-month lease sight-unseen',
              'Assuming the first price is the local price',
              'Ignoring nearby construction sites',
              'Handing over a big cash deposit with no contract',
              'Agreeing to a flat electricity rate without comparing it to the official tariff',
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
