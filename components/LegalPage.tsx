import Link from 'next/link'
import type { ReactNode } from 'react'
import { ChevronRightIcon } from '@/components/icons'

export interface LegalSection {
  id: string
  heading: string
  body: ReactNode
}

/** Company details shown on the legal pages; must match the footer and structured data. */
export const COMPANY = {
  legalName: 'CHATFLY COMPANY LIMITED',
  taxId: '0402211642',
  address:
    'Floor 6, PvcomBank Building, 2 30/4 Street, Hoa Cuong Bac Ward, Hai Chau District, Da Nang City, Vietnam',
  email: 'hello@expatsdanang.com',
}

/**
 * Layout for the privacy policy and terms: a title block, an "on this page"
 * list that stays in view on desktop, and numbered sections.
 */
export function LegalPage({
  title,
  updated,
  intro,
  sections,
}: {
  title: string
  /** Shown as "Last updated", e.g. "18 December 2026". */
  updated: string
  intro: ReactNode
  sections: LegalSection[]
}) {
  return (
    <>
      <nav className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center gap-1.5 text-xs text-gray-400">
        <Link href="/" className="hover:text-gray-700">Home</Link>
        <ChevronRightIcon size={12} />
        <span className="text-gray-700">{title}</span>
      </nav>

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pb-20">
        <header className="py-8 border-b border-[#E5E7EB] mb-10 max-w-3xl">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">{title}</h1>
          <p className="text-sm text-gray-500">Last updated: {updated}</p>
          <div className="mt-5 text-base text-gray-600 leading-relaxed space-y-3">{intro}</div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[220px_1fr] gap-10">
          <aside className="hidden lg:block">
            <div className="lg:sticky lg:top-24">
              <p className="text-xs font-semibold uppercase tracking-widest text-gray-400 mb-3">On this page</p>
              <ol className="space-y-2 text-sm">
                {sections.map((s, i) => (
                  <li key={s.id}>
                    <a href={`#${s.id}`} className="text-gray-600 hover:text-[#1D9E75] transition-colors">
                      {i + 1}. {s.heading}
                    </a>
                  </li>
                ))}
              </ol>
            </div>
          </aside>

          <div className="max-w-3xl space-y-10">
            {sections.map((s, i) => (
              <section key={s.id} id={s.id} className="scroll-mt-24">
                <h2 className="text-xl font-semibold text-gray-900 mb-3">
                  {i + 1}. {s.heading}
                </h2>
                <div className="text-[15px] text-gray-700 leading-relaxed space-y-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:space-y-1.5 [&_a]:text-[#1D9E75] [&_a]:underline [&_strong]:text-gray-900">
                  {s.body}
                </div>
              </section>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}
