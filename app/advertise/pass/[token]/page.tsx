import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { PassManager } from '@/components/events/PassManager'
import { getEventPass, getPassEvents } from '@/lib/events-server'

// Uses left and review results change at any moment; never serve from cache.
export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Your year pass',
  robots: { index: false, follow: false },
  // The address is the key to the pass: do not send it to sites linked from here.
  referrer: 'no-referrer',
}

export default async function PassPage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params
  const pass = await getEventPass(token)
  if (!pass) notFound()
  const events = await getPassEvents(pass.id)
  return (
    <div className="bg-[#FBFAF6] px-4 pt-10 pb-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-[1200px]">
        <PassManager
          pass={{
            token: pass.token,
            hostName: pass.host_name,
            total: pass.total_uses,
            used: pass.used_uses,
            expiresAt: Date.parse(pass.expires_at),
            blocked: pass.status !== 'active',
          }}
          events={events}
          // eslint-disable-next-line react-hooks/purity -- a server component, rendered per request
          renderedAt={Date.now()}
        />
      </div>
    </div>
  )
}
