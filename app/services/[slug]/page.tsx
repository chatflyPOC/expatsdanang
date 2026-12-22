import { notFound } from 'next/navigation'
import { getService, SERVICES } from '@/lib/services'
import { ServiceHero } from '@/components/ServiceHero'
import { ServiceContent } from '@/components/ServiceContent'
import { ServiceListings } from '@/components/ServiceListings'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { RelatedLinks } from '@/components/RelatedLinks'
import { ResponsibleEditor } from '@/components/ResponsibleEditor'
import { HUB_LINKS, SERVICE_LINKS } from '@/lib/internal-links'
import type { Metadata } from 'next'
import { JsonLd } from '@/components/JsonLd'
import { pageMetadata, serviceLd } from '@/lib/seo'

export async function generateStaticParams() {
  return SERVICES.filter((s) => !s.hubPath).map((s) => ({ slug: s.slug }))
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const service = getService(slug)
  if (!service) return {}
  return pageMetadata({
    title: service.metaTitle ?? service.title,
    description: service.metaDescription,
    path: `/services/${slug}`,
    keywords: [`${service.title} Da Nang`, 'Da Nang expat services', 'expat Da Nang', service.title.toLowerCase()],
  })
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const service = getService(slug)
  if (!service) notFound()

  return (
    <>
      <JsonLd data={[serviceLd(service)]} />
      {/* No "Services" crumb: there is no services index page for it to point at. */}
      <Breadcrumbs
        className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 py-3"
        items={[
          { name: 'Home', path: '/' },
          { name: service.title, path: `/services/${service.slug}` },
        ]}
      />

      <ServiceHero service={service} />

      {/* Expanded service content (900+ words) */}
      <ServiceContent serviceSlug={slug as 'airport-transfer' | 'bank-account' | 'visa-documents' | 'translation'} />

      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
        <ServiceListings serviceSlug={slug} />
      </div>

      <div className="max-w-[800px] mx-auto px-4 sm:px-6 lg:px-8 pb-16 space-y-10">
        <RelatedLinks links={SERVICE_LINKS[slug] ?? HUB_LINKS.general} exclude={`/services/${slug}`} />
        <ResponsibleEditor />
      </div>
    </>
  )
}
