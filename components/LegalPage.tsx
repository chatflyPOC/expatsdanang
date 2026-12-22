import type { ReactNode } from 'react'
import { Breadcrumbs } from '@/components/Breadcrumbs'

export interface LegalSection {
  id: string
  heading: string
  body: ReactNode
}

export { COMPANY } from '@/lib/company'

/**
 * Layout for the privacy policy and terms: a title block, an "on this page"
 * list that stays in view on desktop, and numbered sections.
 */
export function LegalPage({
  title,
  path,
  updated,
  intro,
  sections,
}: {
  title: string
  /** The page's own path, for the breadcrumb. */
  path: string
  /** Shown as "Last updated", e.g. "18 December 2026". */
  updated: string
  intro: ReactNode
  sections: LegalSection[]
}) {
  return (
    <>
      <Breadcrumbs
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-3"
        items={[{ name: 'Home', path: '/' }, { name: title, path }]}
      />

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
