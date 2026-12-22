import type { NextConfig } from "next";

const SUPABASE_HOST = "https://kdlmuicpuxbduzgednih.supabase.co";

// Our own upload bucket (admin uploads and business submissions).
const GCS_BUCKET = process.env.GCS_BUCKET_NAME;

/**
 * Content Security Policy, shipped in report-only mode.
 *
 * Two constraints shape this policy and are worth stating, because they rule
 * out the stricter approach the Next.js docs describe:
 *
 * 1. A nonce-based strict CSP requires per-request nonces, which requires
 *    dynamic rendering. The homepage was only just moved back onto ISR
 *    (`x-vercel-cache: HIT`), and forcing it dynamic again to tighten the CSP
 *    would trade a measured performance win for a theoretical security one.
 *
 * 2. Google Tag Manager injects tags at runtime, by design. Any policy that
 *    would meaningfully constrain injected scripts also breaks GTM the moment
 *    a new tag is added in the container UI.
 *
 * So `script-src` carries 'unsafe-inline'. This policy is therefore an origin
 * allowlist, not XSS protection — it limits *where* resources may come from,
 * and locks down framing, objects, base URI and form targets. That is worth
 * having; it is not the same as a strict CSP, and should not be described as one.
 *
 * Report-only until violation reports confirm nothing legitimate is blocked.
 * Switch the header name to `Content-Security-Policy` to enforce.
 */
const CSP = [
  "default-src 'self'",
  // 'unsafe-inline' is required by GTM and Clarity; see note above.
  `script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://*.clarity.ms`,
  "style-src 'self' 'unsafe-inline'",
  `img-src 'self' data: blob: https://storage.googleapis.com https://img.vietqr.io https://images.unsplash.com https://plus.unsplash.com https://res.cloudinary.com https://lh3.googleusercontent.com https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com`,
  "font-src 'self' data:",
  `connect-src 'self' ${SUPABASE_HOST} wss://kdlmuicpuxbduzgednih.supabase.co https://www.googletagmanager.com https://*.clarity.ms https://c.bing.com https://*.google-analytics.com https://*.analytics.google.com`,
  // TikTok's Embed Player, mounted when a visitor presses play on a video.
  "frame-src https://www.googletagmanager.com https://www.tiktok.com",
  "media-src 'self'",
  "worker-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  // `upgrade-insecure-requests` is deliberately absent: browsers ignore it in a
  // report-only policy and log a console error on every page load. Add it in
  // the same change that switches this header to enforcing.
].join("; ");

const nextConfig: NextConfig = {
  // Don't advertise the framework/version on every response.
  poweredByHeader: false,
  experimental: {
    mcpServer: false,
    // experimental.inlineCss was measured and rejected. It flips Lighthouse's
    // render-blocking audit from 0.5 to 1, but the median of three runs showed
    // FCP +8ms and LCP +39ms, and it inflates the document from 135KB to 381KB
    // uncompressed — which every returning visitor pays on every page. The site
    // already measures LCP 0.51s at Performance 100 in production, so there is
    // no headroom the flag could buy back. Passing the audit is not the goal.
  },
  async redirects() {
    // Housing and motorbike each had two competing indexable pages: a ~35-word
    // /services/ stub and the real hub carrying the live inventory. The stubs
    // fold into the hubs so one URL owns each intent.
    return [
      { source: "/services/housing", destination: "/housing", permanent: true },
      {
        source: "/services/motorbike-rental",
        destination: "/motorbike-rental",
        permanent: true,
      },
      // Author profiles that did not belong to real people. Temporary, so a real
      // person's profile can use the path later.
      { source: "/authors/:id(linh|minh|trang)", destination: "/about", permanent: false },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
          },
          { key: "Content-Security-Policy-Report-Only", value: CSP },
        ],
      },
    ];
  },
  images: {
    remotePatterns: [
      // Allow real listing photos hosted on common image CDNs
      { protocol: "https", hostname: "images.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "plus.unsplash.com", pathname: "/**" },
      { protocol: "https", hostname: "res.cloudinary.com", pathname: "/**" },
      { protocol: "https", hostname: "lh3.googleusercontent.com", pathname: "/**" },

      // Photos uploaded to our own GCS bucket. /api/upload has always returned
      // storage.googleapis.com URLs, but the host was never allowed here, so an
      // uploaded directory photo could not render through next/image. Scoped
      // to our bucket, not every bucket on the host.
      ...(GCS_BUCKET
        ? [{ protocol: "https" as const, hostname: "storage.googleapis.com", pathname: `/${GCS_BUCKET}/**` }]
        : []),

      // Directory seed photos, hotlinked from each business's own site.
      // This list is a stopgap, not an architecture: every one of these is
      // someone else's server, so a redesign on their side breaks a card on
      // ours, and we are spending their bandwidth. Replace a row's images
      // with an upload from the admin Directory tab and its host can come
      // off this list. The list should shrink over time, not grow.
      { protocol: "https", hostname: "acecoworking.vn", pathname: "/**" },
      { protocol: "https", hostname: "apu.edu.vn", pathname: "/**" },
      { protocol: "https", hostname: "bvtamtridanang.com.vn", pathname: "/**" },
      { protocol: "https", hostname: "cardipizzeria.com", pathname: "/**" },
      { protocol: "https", hostname: "coworkingdanang.com", pathname: "/**" },
      { protocol: "https", hostname: "danang.sis.edu.vn", pathname: "/**" },
      { protocol: "https", hostname: "herbalspa.vn", pathname: "/**" },
      { protocol: "https", hostname: "hoanmy.com", pathname: "/**" },
      { protocol: "https", hostname: "lecomptoirdng.com", pathname: "/**" },
      { protocol: "https", hostname: "leveninspa.com", pathname: "/**" },
      { protocol: "https", hostname: "madamelan.vn", pathname: "/**" },
      { protocol: "https", hostname: "missteak.co", pathname: "/**" },
      { protocol: "https", hostname: "oliviasprime.com", pathname: "/**" },
      { protocol: "https", hostname: "rootsplantbasedcafe.com", pathname: "/**" },
      { protocol: "https", hostname: "shamrocksportsbar.com", pathname: "/**" },
      // sns.edu.vn is deliberately absent. Its photos load from Vietnam
      // but its origin refuses Vercel's image optimizer, so every
      // /_next/image request for them came back 400 while the hosts
      // added alongside returned 200. Allowlisting it only buys a
      // broken card; those photos need uploading to our own storage.
      { protocol: "https", hostname: "spandayoga.vn", pathname: "/**" },
      { protocol: "https", hostname: "thenewgym.vn", pathname: "/**" },
      // Two businesses serve their photos from a CDN of their own rather
      // than the site domain: fmp.vn is the clinic group's, and
      // cdn-kvweb.citigo.net is the KiotViet storefront host Nobipet's
      // shop runs on.
      { protocol: "https", hostname: "cdn.fmp.vn", pathname: "/**" },
      { protocol: "https", hostname: "cdn-kvweb.citigo.net", pathname: "/**" },
      // Wix's shared image CDN, not one business's own server: the climbing
      // gym's photo lives here. Broader than the entries around it, closer in
      // kind to the Cloudinary and Unsplash CDNs above.
      { protocol: "https", hostname: "static.wixstatic.com", pathname: "/**" },
      { protocol: "https", hostname: "statics.vincom.com.vn", pathname: "/**" },
      { protocol: "https", hostname: "xliiicoffee.com", pathname: "/**" },
    ],
  },
};

export default nextConfig;
