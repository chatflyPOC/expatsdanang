import Link from 'next/link'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ChevronRightIcon } from '@/components/icons'
import { DirectoryBrowser } from '@/components/directory/DirectoryBrowser'
import { AdvertiseCta } from '@/components/advertise/AdvertiseCta'
import { getBusinesses, getCategoryCounts } from '@/lib/directory'
import { CATEGORIES, getCategory } from '@/types/directory'
import { JsonLd } from '@/components/JsonLd'
import { isCategoryIndexable, NOINDEX } from '@/lib/indexing'
import { DIRECTORY_LINKS } from '@/lib/internal-links'
import { RelatedLinks } from '@/components/RelatedLinks'
import { absoluteUrl, breadcrumbLd, pageMetadata } from '@/lib/seo'

interface Props {
  params: Promise<{ category: string }>
}

/** The eight categories are a fixed config, so every category page prerenders. */
export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ category: c.slug }))
}

export const revalidate = 3600

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params
  const config = getCategory(category)
  if (!config) return { title: 'Not found', ...NOINDEX }

  const meta = pageMetadata({
    title: config.metaTitle,
    description: config.metaDescription,
    path: `/directory/${config.slug}`,
    keywords: config.keywords,
  })

  // A category with fewer than MIN_CATEGORY_LISTINGS places is little more than
  // a heading. It stays reachable — somebody browsing the hub should still be able to open
  // it and ask us to look — but it is not worth indexing, and a handful of
  // near-identical sparse pages is how a directory earns a thin-content
  // problem. `follow` stays on so the links out of it still count.
  const counts = await getCategoryCounts()
  return isCategoryIndexable(counts[config.slug]) ? meta : { ...meta, ...NOINDEX }
}

export default async function DirectoryCategoryPage({ params }: Props) {
  const { category } = await params
  const config = getCategory(category)
  if (!config) notFound()

  const businesses = await getBusinesses(config.slug)
  const Icon = config.icon

  return (
    <div className="min-h-screen bg-white">
      <JsonLd
        data={[
          breadcrumbLd([
            { name: 'Home', path: '/' },
            { name: 'Directory', path: '/directory' },
            { name: config.label, path: `/directory/${config.slug}` },
          ]),
          {
            '@type': 'ItemList',
            name: config.metaTitle,
            description: config.metaDescription,
            url: absoluteUrl(`/directory/${config.slug}`),
            numberOfItems: businesses.length,
            itemListElement: businesses.map((b, i) => ({
              '@type': 'ListItem',
              position: i + 1,
              item: {
                '@type': config.schemaType,
                name: b.name,
                url: absoluteUrl(`/directory/${b.category}/${b.slug}`),
                ...(b.address
                  ? {
                      address: {
                        '@type': 'PostalAddress',
                        streetAddress: b.address,
                        addressLocality: b.district_label,
                        addressRegion: 'Da Nang',
                        addressCountry: 'VN',
                      },
                    }
                  : {}),
              },
            })),
          },
        ]}
      />

      <div className="bg-[#FBFAF6] border-b border-[#ECE8DF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <nav className="flex items-center gap-1.5 text-xs text-gray-400 mb-5">
            <Link href="/" className="hover:text-gray-700">Home</Link>
            <ChevronRightIcon size={12} />
            <Link href="/directory" className="hover:text-gray-700">Directory</Link>
            <ChevronRightIcon size={12} />
            <span className="text-gray-700">{config.label}</span>
          </nav>

          <p className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#0F6E56]">
            <Icon size={18} /> {config.label}
          </p>
          <h1 className="text-[32px] sm:text-[42px] font-extrabold leading-[1.08] tracking-[-0.03em] text-[#0E1E2B] mb-3 [text-wrap:balance]">{config.metaTitle}</h1>
          <p className="text-[17px] leading-relaxed text-[#3B4A55] max-w-2xl">{config.metaDescription}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <DirectoryBrowser initialBusinesses={businesses} category={config.slug} />

        <AdvertiseCta kind="listing" className="mt-12" />

        <RelatedLinks className="mt-12" title="Useful for this" links={DIRECTORY_LINKS[config.slug]} />

        <div className="mt-12 flex flex-wrap gap-2">
          <p className="text-xs text-gray-400 w-full mb-1">Other categories</p>
          {CATEGORIES.filter((c) => c.slug !== config.slug).map((c) => (
            <Link
              key={c.slug}
              href={`/directory/${c.slug}`}
              className="text-xs border border-[#E5E7EB] px-3 py-1.5 rounded-full text-gray-600 hover:border-[#1D9E75] hover:text-[#0F6E56] transition-colors"
            >
              {c.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  )
}
