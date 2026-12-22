import Link from 'next/link'
import { getLiveGuides } from '@/lib/guides-server'
import { resolveGuides, resolvePages, type LinkSet, type PageLink } from '@/lib/internal-links'

/**
 * "Read next" block at the foot of a page: the guides and pages its topic leads
 * to (lib/internal-links.ts). `exclude` drops a link to the page it sits on.
 */
export async function RelatedLinks({
  links,
  title = 'Read next',
  exclude,
  className = '',
}: {
  links: LinkSet
  title?: string
  exclude?: string
  className?: string
}) {
  const live = await getLiveGuides()
  const items: PageLink[] = [
    ...resolveGuides(links.guides, live).map((g) => ({ href: `/guides/${g.slug}`, title: g.title, text: g.excerpt })),
    ...resolvePages(links.pages),
  ].filter((l) => l.href !== exclude)
  return <RelatedLinksList items={items} title={title} className={className} />
}

export function RelatedLinksList({ items, title, className = '' }: { items: PageLink[]; title: string; className?: string }) {
  if (items.length === 0) return null
  return (
    <section aria-label={title} className={`border-t border-[#E5E7EB] pt-8 ${className}`}>
      <h2 className="mb-2 text-xl font-semibold text-gray-900">{title}</h2>
      <ul className="grid gap-x-10 sm:grid-cols-2">
        {items.map((l) => (
          <li key={l.href} className="border-b border-[#ECE8DF]">
            <Link href={l.href} className="group block py-4 focus-visible:outline-2 focus-visible:outline-[#0A3A5C]">
              <span className="block font-semibold text-gray-900 group-hover:text-[#0F6E56]">{l.title}</span>
              <span className="mt-1 line-clamp-2 block text-sm leading-relaxed text-gray-600">{l.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
