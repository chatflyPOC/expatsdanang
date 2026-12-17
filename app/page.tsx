import { HeroSection } from '@/components/HeroSection'
import { TrustBar, TrustBarFallback } from '@/components/TrustBar'
import { FeaturedListings } from '@/components/FeaturedListings'
import { ExploreDanang } from '@/components/ExploreDanang'
import { HomeStories } from '@/components/videos/HomeStories'
import { DirectoryMarquee } from '@/components/directory/DirectoryMarquee'
import { ReviewsSection } from '@/components/ReviewsSection'
import { ListBusinessBanner } from '@/components/ListBusinessBanner'
import { getCategoryCounts } from '@/lib/directory'
import { createPublicClient } from '@/lib/supabase/server'

export const revalidate = 86400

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
  const [stats, reviews, categoryCounts] = await Promise.all([getStats(), getReviews(), getCategoryCounts()])
  const listingTotal = Object.values(categoryCounts).reduce((sum, n) => sum + n, 0)
  const expatsHelped = stats.find((s: { key: string }) => s.key === 'expats_helped')?.value

  return (
    <>
      <HeroSection />
      {stats.length > 0 ? <TrustBar stats={stats} /> : <TrustBarFallback />}
      <FeaturedListings />
      <DirectoryMarquee />
      <ExploreDanang />
      <HomeStories />
      <ReviewsSection reviews={reviews} />
      <ListBusinessBanner
        expatsHelped={expatsHelped}
        listings={listingTotal}
        categories={Object.keys(categoryCounts).length}
      />
    </>
  )
}
