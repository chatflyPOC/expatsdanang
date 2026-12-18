import { CheckIcon } from '@/components/icons'
import { ServiceConfig } from '@/types'

export function ServiceHero({ service }: { service: ServiceConfig }) {
  return (
    <div className="bg-[#FBFAF6] border-b border-[#ECE8DF] px-4 sm:px-6 lg:px-8 pt-10 pb-8">
      <div className="max-w-[1200px] mx-auto">
        <p className="mb-3 text-sm font-bold text-[#0F6E56]">{service.title}</p>
        <h1 className="mb-3 text-[32px] font-extrabold leading-[1.1] tracking-[-0.03em] text-[#0E1E2B] sm:text-[40px] [text-wrap:balance]">
          {getHeroTitle(service.slug)}
        </h1>
        <p className="mb-7 max-w-xl text-[17px] leading-relaxed text-[#3B4A55]">{service.description}</p>
        {/* What you get, as a list on hairlines rather than three identical cards */}
        <ul className="grid grid-cols-1 border-t border-[#ECE8DF] sm:grid-cols-3 sm:divide-x sm:divide-[#ECE8DF]">
          {service.bullets.map((b) => (
            <li key={b} className="flex items-start gap-2.5 border-b border-[#ECE8DF] py-3.5 sm:border-b-0 sm:px-5 sm:first:pl-0">
              <CheckIcon size={18} strokeWidth={2.25} className="mt-0.5 flex-shrink-0 text-[#0F6E56]" />
              <p className="text-[15px] leading-relaxed text-[#3B4A55]">{b}</p>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

function getHeroTitle(slug: string): string {
  const titles: Record<string, string> = {
    'airport-transfer': 'Arrive stress-free in Da Nang',
    'housing': 'Find your home in Da Nang',
    'bank-account': 'Open your Vietnamese bank account',
    'visa-documents': 'Sort your visa & documents',
    'translation': 'Professional translation services',
    'motorbike-rental': 'Explore Da Nang on two wheels',
  }
  return titles[slug] || 'Service details'
}
