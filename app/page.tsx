import type { Metadata } from 'next'
import { HeroSection } from '@/components/HeroSection'
import { StartHere } from '@/components/StartHere'
import { FeaturedListings } from '@/components/FeaturedListings'
import { ExploreDanang } from '@/components/ExploreDanang'
import { HomeStories } from '@/components/videos/HomeStories'
import { DirectoryMarquee } from '@/components/directory/DirectoryMarquee'
import { ReviewsSection } from '@/components/ReviewsSection'
import { ListBusinessBanner } from '@/components/ListBusinessBanner'
import { getCategoryCounts } from '@/lib/directory'
import { getFeaturedHousingListings } from '@/lib/listings'
import { JsonLd } from '@/components/JsonLd'
import { localBusinessLd, personLd } from '@/lib/seo'
import { RESPONSIBLE_EDITOR } from '@/lib/authors'
import { createPublicClient } from '@/lib/supabase/server'

export const revalidate = 86400

export const metadata: Metadata = { alternates: { canonical: '/' } }

async function getStats() {
  try {
    const supabase = createPublicClient()
    const { data } = await supabase.from('site_stats').select('*')
    return data || []
  } catch {
    return []
  }
}

async function getReviews() {
  try {
    const supabase = createPublicClient()
    const { data } = await supabase
      .from('reviews')
      .select('*')
      .eq('status', 'approved')
      .order('sort_order')
    return data || []
  } catch {
    return []
  }
}

export default async function HomePage() {
  const [stats, reviews, categoryCounts, featured] = await Promise.all([
    getStats(),
    getReviews(),
    getCategoryCounts(),
    getFeaturedHousingListings(4),
  ])
  const listingTotal = Object.values(categoryCounts).reduce((sum, n) => sum + n, 0)
  const expatsHelped = stats.find((s: { key: string }) => s.key === 'expats_helped')?.value
  // The housing tile under the hero shows a real place: the last featured
  // listing's cover, since the first is already on the hero photo.
  const tileListing = featured[featured.length - 1]
  const housingPhoto = tileListing?.images?.[tileListing.cover_image_index ?? 0] ?? tileListing?.images?.[0]

  return (
    <div className="bg-[#FBFAF6]">
      <JsonLd data={[localBusinessLd(), personLd(RESPONSIBLE_EDITOR)]} />
      <HeroSection stats={stats} spotlight={featured[0]} />
      <StartHere directoryCount={listingTotal} housingPhoto={housingPhoto} />
      <FeaturedListings listings={featured} />
      <DirectoryMarquee />
      <ExploreDanang />
      <HomeStories />
      <ReviewsSection reviews={reviews} />
      <ListBusinessBanner
        expatsHelped={expatsHelped}
        listings={listingTotal}
        categories={Object.keys(categoryCounts).length}
      />
    </div>
  )
}
