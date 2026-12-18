/**
 * Every page under /guides regenerates at most hourly: ratings, video strips
 * and the related-guides list come from the database, and the static guide
 * pages export no `revalidate` of their own. The lowest value across a route's
 * layouts and page wins, so this sets the ceiling for all of them.
 *
 * The admin's on-demand revalidation targets this layout to refresh every guide
 * at once (see app/api/revalidate/route.ts).
 */
export const revalidate = 3600

export default function GuidesLayout({ children }: { children: React.ReactNode }) {
  return children
}
