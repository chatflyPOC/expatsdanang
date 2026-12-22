/**
 * Rich, expanded content for service pages (900-1000 words each)
 * Sections include: overview, why choose us, process, pricing, FAQ, etc.
 *
 * This content replaces the thin 66-88 word descriptions currently shown.
 * Used by ServiceContent component to render fuller pages.
 */

export const SERVICE_CONTENT = {
  'airport-transfer': {
    sections: [
      {
        type: 'intro',
        content: `Arriving at Da Nang International Airport for the first time can be stressful. You're jet-lagged, unfamiliar with Vietnamese, and overwhelmed by touts and taxi drivers. Our airport transfer service is designed to remove that stress—a reliable, English-speaking driver waiting for you with a nameplate, fixed pricing, and a vehicle suited to your group size.`,
      },
      {
        type: 'heading',
        level: 2,
        content: `Why Use an Airport Transfer Instead of Grab or a Taxi?`,
      },
      {
        type: 'comparison',
        items: [
          {
            name: 'Grab & Ride-Hailing',
            issues: [
              'Requires app download + Vietnamese SIM or WiFi setup (tricky for first-time arrivals)',
              'Surge pricing during peak hours (can double the base fare)',
              'Unpredictable arrival times + unknown driver reputation',
            ],
          },
          {
            name: 'Street Taxis & Touts',
            issues: [
              'No fixed pricing (driver may demand 2–3× the metered fare)',
              'Limited English communication',
              'Safety concerns (unmarked vehicles, unregistered drivers)',
              'Hidden surcharges after arrival',
            ],
          },
          {
            name: 'Our Airport Transfer',
            benefits: [
              '✅ Driver waits with your name at arrivals (no app, no waiting)',
              '✅ Fixed price—no surge pricing, no hidden charges',
              '✅ English-speaking, vetted driver',
              '✅ Clean, reliable vehicle',
              '✅ Flexible cancellation (up to 2 hours before pickup)',
            ],
          },
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `Pickup Process (Step-by-Step)`,
      },
      {
        type: 'steps',
        items: [
          { num: 1, title: 'Book ahead', desc: 'Tell us your flight time, airline, and destination. We track your flight arrival in real-time.' },
          { num: 2, title: 'Arrive & exit', desc: 'After baggage claim, proceed to arrivals hall. Look for your name on a placard.' },
          { num: 3, title: 'Meet your driver', desc: 'Confirm your name, ask any questions. Driver explains route, takes luggage to car.' },
          { num: 4, title: 'Drive to destination', desc: '20–45 min depending on location. AC vehicle, bottled water provided.' },
          { num: 5, title: 'Arrive & pay', desc: 'Fixed rate charged; no additional fees. Receipt provided for records.' },
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `Airport Transfer Pricing`,
      },
      {
        type: 'pricing-table',
        rows: [
          { type: 'Sedan (1–3 passengers)', anThuong: '$15', nguHanhSon: '$18', note: 'Red-eye or customs delay: +$5' },
          { type: 'Van (4–7 passengers)', anThuong: '$25', nguHanhSon: '$30', note: 'Side stops available: +$5' },
          { type: 'Group Minibus (8–12)', anThuong: 'Quote', nguHanhSon: 'Quote', note: 'Typically $50–80' },
        ],
        note: 'Pricing includes: driver, fuel, tolls, meet & greet. Optional tips appreciated (10–15%).',
      },
      {
        type: 'heading',
        level: 2,
        content: `FAQ`,
      },
      {
        type: 'faq',
        items: [
          { q: "What if my flight is delayed?", a: "We track your flight in real-time. If delayed, your driver waits free of charge (up to 3 hours past the original landing time)." },
          { q: "Can I request a specific driver?", a: "Yes. If you've used our service before and prefer a driver, mention it when booking. We'll do our best to arrange it." },
          { q: "What about luggage?", a: "Unlimited luggage. Sedans fit 3 large suitcases + personal bags. Vans fit 6+ suitcases. Ask when booking if you have oversized items." },
          { q: "Is tipping mandatory?", a: "No. Our pricing is all-inclusive. Tips (10–15%) are appreciated but entirely optional." },
          { q: "Do you accept card payment or only cash?", a: "Both. Pay via card (Visa/Mastercard) in advance, or cash (VND) to driver." },
          { q: "What if I want to stop for coffee before my hotel?", a: "Sure. Stops add ~$5 per 15 minutes. Let us know when booking." },
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `Why Choose Our Airport Transfer?`,
      },
      {
        type: 'benefits',
        items: [
          '200+ expats transferred — trusted by newcomers since 2023',
          '5-star reviews — "Professional, friendly, stress-free first arrival"',
          'English-speaking drivers — no language barriers',
          'Fixed pricing — no surge, no haggling',
          'Transparent — questions answered honestly',
        ],
      },
    ],
  },

  // Facts below match /guides/opening-bank-account-da-nang, which lists the sources.
  'bank-account': {
    sections: [
      {
        type: 'intro',
        content: `Whether a bank in Da Nang will open an account for you depends mostly on how long your visa or residence card has left. We check that first, tell you which bank is worth the trip, prepare the papers and go to the branch with you.`,
      },
      {
        type: 'heading',
        level: 2,
        content: `When a Vietnamese Account Is Worth Having`,
      },
      {
        type: 'list',
        items: [
          'You are paid by a company in Vietnam',
          'Your landlord wants rent by bank transfer',
          'You want to pay by local bank QR code in shops and markets',
          'You are staying long enough that cash and foreign card fees add up',
        ],
        note: 'Here for a few months only? A foreign card, cash and Wise usually cover it, and we will tell you so.',
      },
      {
        type: 'heading',
        level: 2,
        content: `Which Banks Accept Foreigners?`,
      },
      {
        type: 'bank-comparison',
        banks: [
          {
            name: 'Timo by BVBank',
            details: [
              'Its own FAQ accepts a 3-month tourist visa that is still valid on the day you register',
              'You register in person, not in the app',
              'With a short visa you get a spending account but no card',
            ],
          },
          {
            name: 'Techcombank',
            details: [
              'Good English app',
              'Asks for a residence card or visa issued for at least 6 months, with at least 6 months left',
              'That rules out a 90-day e-visa',
            ],
          },
          {
            name: 'Vietcombank',
            details: [
              'State-owned, with a very large ATM network',
              'Accounts in VND or foreign currency for foreigners with a valid visa and the required documents',
              'Branches read the rule differently, so we phone before you go',
            ],
          },
          {
            name: 'BIDV',
            details: [
              'State-owned, and open to foreign individuals',
              'Reports on short visas conflict, so we confirm the document list with the branch',
            ],
          },
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `Documents to Bring`,
      },
      {
        type: 'requirements',
        sections: [
          {
            title: 'Always',
            items: ['Original passport', 'Visa or residence card, with months left on it', 'Vietnamese SIM registered in your own name'],
          },
          {
            title: 'Proof of address',
            items: ['Your lease', 'Proof that your host has registered your stay with the ward police'],
          },
          {
            title: 'If you have them',
            items: ['Work permit or employment contract', 'A clear reason for the account: salary, rent or bills'],
          },
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `How It Works`,
      },
      {
        type: 'steps',
        items: [
          { num: 1, title: 'Tell us your visa type and expiry date', desc: 'We tell you honestly whether an account is realistic, and whether you would get a card with it.' },
          { num: 2, title: 'We phone the branch', desc: 'Branches of the same bank give different answers, so we confirm the document list for your nationality and visa.' },
          { num: 3, title: 'We prepare the papers', desc: 'We translate the forms and check that your name matches your passport exactly.' },
          { num: 4, title: 'We go to the branch together', desc: 'You have to be there in person: the bank checks your passport and biometrics.' },
          { num: 5, title: 'We test the app before leaving', desc: 'A login and a small transfer, while someone at the counter can still help.' },
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `FAQ`,
      },
      {
        type: 'faq',
        items: [
          { q: "Can I open a bank account on a tourist visa or e-visa?", a: "At most banks, expect a no. Timo by BVBank is the clear exception: its FAQ accepts a 3-month tourist visa that is still valid on the day you register. You get an account, but no card until your visa or residence card has at least a year left." },
          { q: "Should I get a residence card first, just for the bank?", a: "You cannot get one just for that. A Temporary Residence Card needs a sponsor and a reason that qualifies, such as a work permit, a Vietnamese spouse or an investment. Be careful with anyone who sells one as a formality." },
          { q: "What happens to the account when my visa expires?", a: "Cards and transfers can stop working. Take the new visa or residence card to the branch as soon as you have it." },
          { q: "What if my account gets locked or has issues?", a: "Message us. We can help you explain the problem to the bank." },
        ],
      },
    ],
  },

  // Facts below match /guides/visa-options-da-nang, which lists the sources. Fees
  // are government fees under Circular 28/2026; overstay fines are Decree 282/2025.
  // When either changes, change both places.
  'visa-documents': {
    sections: [
      {
        type: 'intro',
        content: `Most visa trouble in Da Nang starts with someone promising an extension that immigration does not give. We tell you which options your situation really allows, prepare the papers for them, and handle the translation and notarization that go with them.`,
      },
      {
        type: 'heading',
        level: 2,
        content: `Which Situation Are You In?`,
      },
      {
        type: 'scenarios',
        scenarios: [
          {
            title: 'You are on an e-visa or visa-free stay and want more time',
            details: [
              'Da Nang immigration does not extend these for individual travellers',
              'You can apply for the next e-visa while still in Vietnam, but you have to exit and re-enter for it to start',
              'We help with the application and check your entry and exit points',
            ],
          },
          {
            title: 'You have a job offer from a company in Vietnam',
            details: [
              'Your employer sponsors the work permit and the matching visa',
              'With both in place you can apply for a residence card of up to 2 years',
              'We help with the translated and notarized documents',
            ],
          },
          {
            title: 'You are married to a Vietnamese citizen, or you invest here',
            details: [
              'Family residence cards run up to 3 years; investor cards depend on the amount invested',
              'You need the right visa type first, and changing type inside Vietnam is restricted',
              'We go through your papers before you book any flights',
            ],
          },
          {
            title: 'You work online and want to live here long term',
            details: [
              'Vietnam has no digital nomad visa, and an e-visa does not give the right to work in Vietnam',
              'A business visa needs an organisation you genuinely do business with',
              'We will not sell you a sponsor you have no link to: a false purpose of stay is fined 20 to 25 million VND',
            ],
          },
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `Visa Types and Government Fees`,
      },
      {
        type: 'visa-table',
        visas: [
          { type: 'E-visa', validity: 'Up to 90 days', renewal: 'Not extended in-country', cost: 'US$25 single, US$50 multiple entry', best: 'Visits and trying out Da Nang' },
          { type: 'Business visa (DN)', validity: 'Up to 1 year', renewal: 'Through your sponsor', cost: 'US$95 (91–180 days), US$135 (181 days – 1 year), multiple entry', best: 'Real business with a Vietnamese organisation' },
          { type: 'Residence card, up to 2 years', validity: 'Up to 2 years', renewal: 'Through your sponsor', cost: 'US$145', best: 'Work permit holders' },
          { type: 'Residence card, over 2 years', validity: 'Over 2 and up to 5 years', renewal: 'Through your sponsor', cost: 'US$155', best: 'Family and investors' },
        ],
      },
      {
        type: 'list',
        items: [
          'These are the government fees in force since 1 April 2026. Our service fee is separate, and we quote it in writing before we start.',
          'You can apply for an e-visa yourself on the government site, evisa.gov.vn.',
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `Documents We Help With`,
      },
      {
        type: 'doc-categories',
        categories: [
          {
            name: 'Immigration',
            items: ['E-visa applications', 'Papers for a sponsored visa or its extension', 'Papers for a Temporary Residence Card', 'Residence registration with the ward police, together with your landlord'],
          },
          {
            name: 'Legal documents',
            items: ['Rental contracts (translation and notarization)', 'Employment contracts (translation)', 'Power of attorney', 'Marriage and birth certificates (translation and legalization)'],
          },
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `FAQ`,
      },
      {
        type: 'faq',
        items: [
          { q: "Can you extend my e-visa or tourist stay?", a: "Not inside Vietnam. E-visas and visa-free stays are not extended for individual travellers, and we do not take money for something immigration will refuse. We can help you apply for the next e-visa and plan the exit and re-entry." },
          { q: "I overstayed my visa. What now?", a: "Contact us or immigration as soon as you notice. Since 15 December 2025 the fine is 500,000 to 2 million VND for an overstay under 16 days, 5 to 10 million for 16 to 29 days, and up to 40 million for a year or more. Deportation can be added, and an overstay can count against later applications." },
          { q: "What is the difference between a residence card and residence registration?", a: "The Temporary Residence Card (thẻ tạm trú) is issued by immigration and replaces a visa. Residence registration (khai báo tạm trú) is the declaration your landlord or hotel files with the police for every foreign guest. Everyone needs the second one; only some people qualify for the first." },
          { q: "I lost my passport. What about my visa?", a: "Report the loss to the police and contact your embassy for a new passport or travel document. Then ask immigration what you need to leave or stay, because your visa was tied to the lost passport. We can translate and go with you." },
          { q: "Can I leave Vietnam and come back on the same visa?", a: "Only if it is a multiple-entry visa that is still valid. With a single-entry e-visa, leaving Vietnam ends it and you need a new one." },
        ],
      },
    ],
  },

  'translation': {
    sections: [
      {
        type: 'intro',
        content: `Rental contracts in Vietnamese. Hospital paperwork. Legal documents. Navigating Vietnam as an expat means constantly translating. Our translation service handles contracts, visas, medical documents, and everyday needs—with certified notarized options for official documents.`,
      },
      {
        type: 'heading',
        level: 2,
        content: `Translation Services We Offer`,
      },
      {
        type: 'heading',
        level: 3,
        content: `Documents (Professional Translation)`,
      },
      {
        type: 'translation-table',
        rows: [
          { doc: 'Rental lease', length: '2–4 pages', time: '1 day', cost: '$20–40' },
          { doc: 'Employment contract', length: '1–3 pages', time: '1 day', cost: '$15–30' },
          { doc: 'Medical record', length: '1–2 pages', time: 'Same day', cost: '$10–20' },
          { doc: 'Visa extension form', length: '1 page', time: '2 hours', cost: '$5–10' },
          { doc: 'Power of attorney', length: '1–2 pages', time: '1 day', cost: '$25–35' },
          { doc: 'Property deed', length: '2–5 pages', time: '2 days', cost: '$30–50' },
        ],
      },
      {
        type: 'heading',
        level: 3,
        content: `Notarized / Certified Translation (For Official Use)`,
      },
      {
        type: 'list',
        items: [
          'Rental contracts (for visa/bank purposes)',
          'Marriage certificates (for property purchase/visa)',
          'Divorce decrees (for remarriage/visa)',
          'Educational diplomas (for employment)',
          'Police clearance (for visa applications)',
        ],
        note: 'Costs +$10–15 per document for certification.',
      },
      {
        type: 'heading',
        level: 3,
        content: `Interpretation (Spoken Translation)`,
      },
      {
        type: 'list',
        items: [
          'Doctor appointments (medical terminology explained)',
          'Bank meetings (account setup, mortgage negotiations)',
          'Landlord meetings (lease negotiations, complaints)',
          'Police / government offices',
          'Court appearances',
          'Business meetings',
        ],
        note: 'Hourly rate: $25–30/hour + transport. Minimum: 2 hours.',
      },
      {
        type: 'heading',
        level: 2,
        content: `Translation Pricing & Timeline`,
      },
      {
        type: 'pricing',
        items: [
          { service: 'Standard Translation', rate: '$0.10–0.15 per English word', min: 'Minimum $10', time: '1–3 days' },
          { service: 'Notarized / Certified', rate: '$0.15–0.20 per English word', min: 'Minimum $25', time: '2–5 days' },
          { service: 'Interpretation (Hourly)', rate: '$25–30/hour', min: 'Minimum 2 hours', time: 'On-demand' },
          { service: 'Emergency / Same-Day', rate: '+50% rush fee', min: 'Submit before 2 PM', time: 'Same day' },
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `Language Pairs Available`,
      },
      {
        type: 'list',
        items: [
          '✅ English ↔ Vietnamese (most common)',
          '✅ French ↔ Vietnamese (available)',
          '✅ German ↔ Vietnamese (available)',
          '✅ Mandarin ↔ Vietnamese (available on request)',
          '⏰ Other languages (Spanish, Japanese, Korean, Arabic) available through partner network — inquire for quotes.',
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `Why You Need Professional Translation`,
      },
      {
        type: 'scenarios',
        scenarios: [
          {
            title: '"I\'ll use Google Translate — it\'s free"',
            problem: 'Google Translate often mistranslates legal/financial terms, producing documents banks & immigration will reject.',
            solution: 'A professional translation takes 1 day and costs $20. It\'s legally defensible and accepted everywhere.',
          },
          {
            title: '"Can I just get a friend to translate?"',
            problem: 'Unofficial translations aren\'t valid for government/legal use. Banks & immigration require certified translators.',
            solution: 'Certified translation costs $20–35 but is valid everywhere.',
          },
          {
            title: '"I\'m in a hurry — what\'s the fastest option?"',
            problem: 'Standard turnaround is 1–3 days.',
            solution: 'Call before 10 AM, pay 50% rush fee, get it by 5 PM same day.',
          },
        ],
      },
      {
        type: 'heading',
        level: 2,
        content: `FAQ`,
      },
      {
        type: 'faq',
        items: [
          { q: "How long does translation typically take?", a: "Standard: 1–3 days. Notarized: 2–5 days. Same-day rush: Submit before 2 PM (+50% fee)." },
          { q: "Do I need certified/notarized translation for everything?", a: "Only for official documents (government, bank, courts). Personal use (understanding a lease) doesn't require it." },
          { q: "Can you translate medical documents?", a: "Yes. Medical terminology is our specialty. Usually same-day for short records." },
          { q: "What if I need interpretation during a meeting?", a: "Yes. $25–30/hour, minimum 2 hours. Let us know location so we can factor in transport." },
          { q: "Do you offer group discounts?", a: "Yes. 3+ documents = 10% discount on standard translation." },
        ],
      },
    ],
  },
}
