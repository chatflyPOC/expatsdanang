import Link from 'next/link'
import { ChevronRightIcon } from '@/components/icons'
import { JsonLd } from '@/components/JsonLd'
import { breadcrumbLd } from '@/lib/seo'

export interface Crumb {
  name: string
  path: string
}

/**
 * Breadcrumb trail plus its BreadcrumbList markup, from one list so the two
 * cannot disagree. The last crumb is the current page and is not a link.
 */
export function Breadcrumbs({ items, className = '' }: { items: Crumb[]; className?: string }) {
  return (
    <>
      <JsonLd data={{ '@context': 'https://schema.org', ...breadcrumbLd(items) }} />
      <nav aria-label="Breadcrumb" className={`text-xs text-gray-500 ${className}`}>
        <ol className="flex flex-wrap items-center gap-1.5">
          {items.map((item, i) => {
            const last = i === items.length - 1
            return (
              <li key={item.path} className="flex min-w-0 items-center gap-1.5">
                {i > 0 && <ChevronRightIcon size={12} aria-hidden />}
                {last ? (
                  <span aria-current="page" className="max-w-[16rem] truncate text-gray-700 sm:max-w-md">{item.name}</span>
                ) : (
                  <Link href={item.path} className="hover:text-gray-700">{item.name}</Link>
                )}
              </li>
            )
          })}
        </ol>
      </nav>
    </>
  )
}
