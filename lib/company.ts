/**
 * The legal entity behind the site: one record for the footer, the legal and
 * about pages and the structured data. A search engine matches an organisation
 * on its name, address, phone and tax ID, so these must never differ by page.
 */
export const COMPANY = {
  legalName: 'CHATFLY COMPANY LIMITED',
  taxId: '0402211642',
  address:
    'Floor 6, PvcomBank Building, 2 30/4 Street, Hoa Cuong Bac Ward, Hai Chau District, Da Nang City, Vietnam',
  /** The same address split up for schema.org PostalAddress. */
  addressParts: {
    streetAddress: 'Floor 6, PvcomBank Building, 2 30/4 Street, Hoa Cuong Bac Ward',
    addressLocality: 'Hai Chau District',
    addressRegion: 'Da Nang City',
    postalCode: '550000',
    addressCountry: 'VN',
  },
  email: 'hello@expatsdanang.com',
  /** E.164, for tel: links and structured data. */
  phone: '+84337788044',
  phoneDisplay: '+84 337 788 044',
} as const
