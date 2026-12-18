import { createHash, timingSafeEqual } from 'node:crypto'
import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/server'
import { STATIC_GUIDE_SLUGS } from '@/lib/guides'
import { GUIDE_CATEGORIES } from '@/lib/advertise'
import { SITE } from '@/lib/seo'

/**
 * POST /api/guides — publish or update an editorial guide from a script or an
 * automation, without the admin UI. Docs: docs/guides-api.md.
 *
 * Auth is a static bearer key (GUIDES_API_KEY), not a login: the callers are
 * cron jobs and no-code tools that cannot hold a Supabase session. The key only
 * reaches this endpoint, so a leaked key can be rotated without touching the
 * service-role key, which stays on the server.
 *
 * Rows are matched on slug: a new slug creates a guide, an existing one is
 * updated, so a retried request never makes a duplicate. On update only the
 * fields sent are changed. Sponsored (paid) guides are never touched here.
 */

const MIN_KEY_LENGTH = 32
const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/

const httpUrl = z.url({ protocol: /^https?$/, error: 'Must be a full http(s) URL' })
/** Optional text: absent leaves the column alone on update, null clears it. */
const text = (max: number) => z.string().trim().max(max).nullable().optional()

const guideSchema = z
  .object({
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .max(100)
      .regex(SLUG_RE, 'Lowercase letters, digits and single hyphens only, e.g. "sim-cards-da-nang"')
      .optional(),
    title: z.string().trim().min(5).max(200),
    excerpt: z.string().trim().min(20).max(500),
    category: z.enum(GUIDE_CATEGORIES),
    content_html: z.string().trim().min(300).max(300_000),
    status: z.enum(['draft', 'published']).optional(),
    published_at: z.iso.datetime({ offset: true }).nullable().optional(),
    meta_title: text(120),
    meta_description: text(320),
    focus_keyword: text(100),
    og_image_url: httpUrl.nullable().optional(),
    read_time: text(30),
    author_name: text(100),
    author_title: text(150),
    author_bio: text(600),
    author_avatar_url: httpUrl.nullable().optional(),
    reviewed_at: z.union([z.iso.date(), z.iso.datetime({ offset: true })]).nullable().optional(),
    key_takeaways: z.array(z.string().trim().min(1).max(300)).max(10).optional(),
    faqs: z
      .array(z.object({ q: z.string().trim().min(1).max(300), a: z.string().trim().min(1).max(2000) }).strict())
      .max(20)
      .optional(),
    sources: z
      .array(z.object({ title: z.string().trim().min(1).max(200), url: httpUrl }).strict())
      .max(20)
      .optional(),
  })
  // Unknown keys are an error, not silently dropped, so a typo such as
  // `contentHtml` fails loudly instead of publishing a guide without it.
  .strict()

type GuideInput = z.infer<typeof guideSchema>

/** Input fields the handler resolves itself rather than copying to the row. */
const DERIVED_FIELDS: ReadonlySet<string> = new Set(['slug', 'status', 'published_at'])

/**
 * Things the guide page cannot render safely or correctly. The key is the
 * security boundary; this catches a generator that pastes in a whole web page
 * or an embed, which would otherwise go live as-is (the page renders
 * content_html unescaped, like the admin editor's output).
 */
const CONTENT_RULES: { re: RegExp; message: string }[] = [
  {
    re: /<\s*(script|iframe|object|embed|form|input|button|style|link|meta|base|frame|frameset)\b/i,
    message: 'content_html may not contain <script>, <iframe>, <style>, <form> or similar tags',
  },
  { re: /<[^>]*\son[a-z]+\s*=/i, message: 'content_html may not contain inline event handlers (onclick=, onerror=, …)' },
  {
    re: /\b(href|src)\s*=\s*["']?\s*(javascript|vbscript|data):/i,
    message: 'content_html may not contain javascript:, vbscript: or data: links',
  },
  {
    re: /<\s*h1\b/i,
    message: 'content_html may not contain <h1>: the page renders the title as the h1. Start sections at <h2>',
  },
]

function checkKey(req: NextRequest): 'ok' | 'unconfigured' | 'denied' {
  const expected = process.env.GUIDES_API_KEY
  if (!expected || expected.length < MIN_KEY_LENGTH) return 'unconfigured'
  const match = /^Bearer\s+(\S+)$/i.exec(req.headers.get('authorization')?.trim() ?? '')
  if (!match) return 'denied'
  // Hash both sides so the comparison is constant-time whatever the lengths.
  const given = createHash('sha256').update(match[1]).digest()
  const wanted = createHash('sha256').update(expected).digest()
  return timingSafeEqual(given, wanted) ? 'ok' : 'denied'
}

/** "Best SIM cards in Đà Nẵng" → "best-sim-cards-in-da-nang". */
function slugify(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
    .replace(/-+$/, '')
}

function readTime(html: string): string {
  const words = html.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length
  return `${Math.max(1, Math.ceil(words / 200))} min read`
}

type Issue = z.core.$ZodIssue

/**
 * A message a caller can act on. Zod's own default messages come out as a bare
 * "Invalid input" in the Next bundle (its locale is not loaded there), so the
 * common codes are spelled out here; custom messages set on a field win.
 */
function describeIssue(issue: Issue, body: unknown): string {
  const unit = (origin: unknown) => (origin === 'array' ? 'items' : 'characters')
  switch (issue.code) {
    case 'invalid_type': {
      const value = issue.path.reduce<unknown>(
        (v, k) => (v && typeof v === 'object' ? (v as Record<PropertyKey, unknown>)[k] : undefined),
        body
      )
      return value === undefined ? 'Required' : `Expected ${issue.expected}`
    }
    case 'too_small':
      return `Must be at least ${issue.minimum} ${unit(issue.origin)}`
    case 'too_big':
      return `Must be at most ${issue.maximum} ${unit(issue.origin)}`
    case 'invalid_value':
      return `Must be one of: ${issue.values.map(String).join(', ')}`
    case 'unrecognized_keys':
      return `Unknown field${issue.keys.length > 1 ? 's' : ''}: ${issue.keys.join(', ')}`
    case 'invalid_format':
      return issue.message && issue.message !== 'Invalid input' ? issue.message : `Invalid ${issue.format}`
    default:
      return issue.message
  }
}

/**
 * Drop the cached /sitemap.xml. On Vercel, revalidatePath('/sitemap.xml') on
 * its own left the sitemap served from cache (x-vercel-cache: HIT, age past the
 * publish) after a guide went live. The sitemap's cache entry also carries the
 * tags Next derives from its route file, app/sitemap.xml/route, so those are
 * expired as well.
 */
function revalidateSitemap() {
  revalidatePath('/sitemap.xml')
  revalidatePath('/sitemap.xml/route')
  revalidatePath('/sitemap.xml', 'layout')
}

function error(status: number, message: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: message, ...extra }, { status })
}

export async function POST(req: NextRequest) {
  const auth = checkKey(req)
  if (auth === 'unconfigured') {
    return error(503, 'Guides API is not configured: set GUIDES_API_KEY (at least 32 characters) on the server')
  }
  if (auth === 'denied') return error(401, 'Missing or invalid API key. Send "Authorization: Bearer <key>"')

  const dryRun = ['1', 'true'].includes(req.nextUrl.searchParams.get('dry_run') ?? '')

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return error(400, 'Body must be JSON')
  }

  const parsed = guideSchema.safeParse(body)
  if (!parsed.success) {
    return error(400, 'Invalid guide', {
      issues: parsed.error.issues.map((i) => ({
        field: i.path.join('.') || '(body)',
        message: describeIssue(i, body),
      })),
    })
  }
  const input: GuideInput = parsed.data

  const slug = input.slug ?? slugify(input.title)
  if (!slug) return error(400, 'Could not derive a slug from the title; send one in "slug"')
  if (STATIC_GUIDE_SLUGS.has(slug)) {
    return error(409, `"${slug}" is a hand-built guide page and cannot be replaced through the API`, { slug })
  }

  const contentProblems = CONTENT_RULES.filter((r) => r.re.test(input.content_html)).map((r) => r.message)
  if (contentProblems.length) {
    return error(400, 'Invalid guide', {
      issues: contentProblems.map((message) => ({ field: 'content_html', message })),
    })
  }

  let supabase: ReturnType<typeof createAdminClient>
  try {
    supabase = createAdminClient()
  } catch (e) {
    console.error('[api/guides] admin client:', e)
    return error(500, 'Server is missing its database credentials')
  }

  const { data: existing, error: lookupError } = await supabase
    .from('guides')
    .select('id, status, published_at, sponsored')
    .eq('slug', slug)
    .maybeSingle()
  if (lookupError) {
    console.error('[api/guides] lookup:', lookupError.message)
    return error(500, 'Database lookup failed')
  }
  if (existing?.sponsored) {
    return error(409, `"${slug}" is a sponsored guide and can only be edited in the admin`, { slug })
  }

  const now = new Date().toISOString()
  const status = input.status ?? (existing?.status as 'draft' | 'published' | undefined) ?? 'draft'
  // The first publish date sticks: re-sending a guide must not make it look new.
  let publishedAt = input.published_at !== undefined ? input.published_at : existing?.published_at ?? null
  if (status === 'published' && !publishedAt) publishedAt = now

  // Only the fields that were sent, so an update leaves the rest alone.
  const row: Record<string, unknown> = Object.fromEntries(
    Object.entries(input).filter(([k, v]) => v !== undefined && !DERIVED_FIELDS.has(k))
  )
  Object.assign(row, {
    slug,
    status,
    published_at: publishedAt,
    read_time: input.read_time ?? readTime(input.content_html),
    updated_at: now,
  })
  if (!existing) {
    // Match what the admin editor writes for a new guide.
    row.key_takeaways ??= []
    row.faqs ??= []
    row.sources ??= []
  }

  const action = existing ? 'updated' : 'created'
  const url = `${SITE.url}/guides/${slug}`

  if (dryRun) {
    return NextResponse.json({ dry_run: true, action: existing ? 'update' : 'create', slug, url, row })
  }

  const write = existing
    ? supabase.from('guides').update(row).eq('id', existing.id)
    : supabase.from('guides').insert(row)
  const { data: saved, error: writeError } = await write
    .select('id, slug, status, published_at, updated_at')
    .single()
  if (writeError) {
    // Two requests creating the same slug at once: the unique index stops the second.
    if (writeError.code === '23505') return error(409, `A guide with slug "${slug}" already exists; retry to update it`, { slug })
    console.error('[api/guides] write:', writeError.message)
    return error(500, 'Saving the guide failed')
  }

  // Publishing, editing a live guide or unpublishing one changes the hub, the
  // guide's page, every related-guides sidebar and the sitemap: the same set the
  // admin's "guides" scope drops in app/api/revalidate/route.ts.
  const revalidated = status === 'published' || existing?.status === 'published'
  if (revalidated) {
    revalidatePath('/guides', 'layout')
    revalidateSitemap()
  }

  console.log(`[api/guides] ${action} ${slug} (${status})`)
  return NextResponse.json(
    { action, ...saved, url, revalidated },
    { status: existing ? 200 : 201 }
  )
}
