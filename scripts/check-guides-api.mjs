#!/usr/bin/env node
/**
 * End-to-end check for POST /api/guides and the pages a guide shows up on.
 *
 * Full smoke test: creates a temporary guide, publishes it, edits it,
 * unpublishes it and deletes it, checking the guide page, the /guides hub and
 * the sitemap at every step (the sitemap only as a warning: see SITEMAP_NOTE):
 *
 *   node scripts/check-guides-api.mjs --base https://www.expatsdanang.com
 *
 * Check one guide that is already live (e.g. after the daily post):
 *
 *   node scripts/check-guides-api.mjs --base https://www.expatsdanang.com --slug best-sim-cards-da-nang
 *
 * Options:
 *   --base <url>      Site to test (default http://localhost:3000)
 *   --slug <slug>     Check this live guide only; nothing is written
 *   --key-env <name>  Env var holding the API key (default GUIDES_API_KEY)
 *   --keep            Smoke test: leave the temporary guide as a draft instead of deleting it
 *
 * Reads the API key and, for the final delete, NEXT_PUBLIC_SUPABASE_URL and
 * SUPABASE_SERVICE_ROLE_KEY from the environment, falling back to .env.local.
 * Exit code 0 when every check passes, 1 otherwise.
 */

import { existsSync, readFileSync } from 'node:fs'

// ---------------------------------------------------------------------------
// Setup

const args = process.argv.slice(2)
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`)
  return i >= 0 && args[i + 1] && !args[i + 1].startsWith('--') ? args[i + 1] : fallback
}
const BASE = arg('base', 'http://localhost:3000').replace(/\/+$/, '')
const SLUG = arg('slug')
const KEY_ENV = arg('key-env', 'GUIDES_API_KEY')
const KEEP = args.includes('--keep')

function loadEnvLocal() {
  if (!existsSync('.env.local')) return
  for (const line of readFileSync('.env.local', 'utf8').split('\n')) {
    const m = /^([A-Z0-9_]+)=(.*)$/.exec(line.trim())
    if (m && process.env[m[1]] === undefined) process.env[m[1]] = m[2].replace(/^"(.*)"$/, '$1')
  }
}
loadEnvLocal()

let passed = 0
let failed = 0
const failures = []
const warnings = []

/**
 * On Vercel, /sitemap.xml is not dropped by on-demand revalidation (measured
 * 2026-12-18): it picks a guide up, or drops it, on its hourly ISR refresh. So
 * a sitemap miss within the first hour is a warning, not a failure.
 */
const SITEMAP_NOTE = 'the sitemap refreshes within an hour on Vercel'
const SITEMAP_GRACE_MS = 65 * 60 * 1000

function warn(name, detail = '') {
  warnings.push(name)
  console.log(`  ! ${name}${detail ? ` \u2014 ${detail}` : ''}`)
}

function check(name, ok, detail = '') {
  if (ok) {
    passed++
    console.log(`  \u2713 ${name}`)
  } else {
    failed++
    failures.push(name)
    console.log(`  \u2717 ${name}${detail ? ` \u2014 ${detail}` : ''}`)
  }
  return ok
}

const section = (title) => console.log(`\n${title}`)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function get(path) {
  const res = await fetch(path.startsWith('http') ? path : `${BASE}${path}`, {
    cache: 'no-store',
    redirect: 'follow',
    headers: { 'User-Agent': 'expatsdanang-guides-check/1.0' },
  })
  return { status: res.status, type: res.headers.get('content-type') ?? '', text: await res.text() }
}

async function api(body, { key, dryRun = false } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (key) headers.Authorization = `Bearer ${key}`
  const res = await fetch(`${BASE}/api/guides${dryRun ? '?dry_run=1' : ''}`, {
    method: 'POST',
    headers,
    body: typeof body === 'string' ? body : JSON.stringify(body),
  })
  let json = null
  try {
    json = await res.json()
  } catch {}
  return { status: res.status, json }
}

/**
 * Re-run `fn` until `done(result)` holds. A page dropped by revalidatePath is
 * re-rendered on its next visit, and a CDN can still answer once from the old
 * copy, so a single read right after a write is not proof either way.
 */
async function eventually(fn, done, { tries = 12, delayMs = 2500 } = {}) {
  let result
  for (let i = 0; i < tries; i++) {
    result = await fn()
    if (done(result)) return { ok: true, result }
    await sleep(delayMs)
  }
  return { ok: false, result }
}

function decodeEntities(s) {
  return s
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
}
const textOf = (html) => decodeEntities(html.replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim()

function h1s(html) {
  return [...html.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => textOf(m[1]))
}
function metaContent(html, attr, value) {
  const tag = [...html.matchAll(/<meta\b[^>]*>/gi)]
    .map((m) => m[0])
    .find((t) => new RegExp(`${attr}="${value}"`, 'i').test(t))
  const m = tag && /content="([^"]*)"/i.exec(tag)
  return m ? decodeEntities(m[1]) : null
}
function canonical(html) {
  const tag = [...html.matchAll(/<link\b[^>]*>/gi)].map((m) => m[0]).find((t) => /rel="canonical"/i.test(t))
  const m = tag && /href="([^"]*)"/i.exec(tag)
  return m ? m[1] : null
}
function jsonLd(html) {
  const out = []
  for (const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(m[1])
      out.push(...(Array.isArray(data) ? data : data['@graph'] ?? [data]))
    } catch {
      out.push({ '@type': '__invalid__' })
    }
  }
  return out
}
const hubHasLink = (html, slug) => html.includes(`href="/guides/${slug}"`)
const sitemapHas = (xml, slug) => xml.includes(`/guides/${slug}</loc>`)

/** The guide's own content: from the ProseMirror div to the FAQ / sources / footer. */
function contentRegion(html) {
  const start = html.indexOf('class="ProseMirror"')
  if (start < 0) return ''
  const ends = ['Frequently asked questions', 'Sources &amp; references', '<footer']
    .map((s) => html.indexOf(s, start))
    .filter((i) => i > start)
  return html.slice(start, ends.length ? Math.min(...ends) : undefined)
}

// ---------------------------------------------------------------------------
// Checks on one guide page

/**
 * `expect` is what the guide was sent with (smoke test) or null (live check,
 * where the page is checked for being well-formed rather than for exact values).
 */
async function checkGuidePage(slug, expect) {
  const page = await get(`/guides/${slug}`)
  if (!check(`GET /guides/${slug} \u2192 200`, page.status === 200, `got ${page.status}`)) return page
  const html = page.text

  const headings = h1s(html)
  check('exactly one <h1>', headings.length === 1, `found ${headings.length}`)
  if (expect) check('<h1> is the title', headings[0] === expect.title, `got "${headings[0]}"`)

  const title = textOf(/<title>([\s\S]*?)<\/title>/i.exec(html)?.[1] ?? '')
  check('<title> is set', title.length > 0)
  if (expect) check('<title> uses meta_title', title.includes(expect.meta_title ?? expect.title), `got "${title}"`)

  const description = metaContent(html, 'name', 'description')
  check('meta description is set', !!description)
  if (expect) {
    check(
      'meta description matches',
      description === (expect.meta_description ?? expect.excerpt),
      `got "${description}"`
    )
  }

  const canon = canonical(html)
  check('canonical points at the guide', !!canon && canon.endsWith(`/guides/${slug}`), `got ${canon}`)
  check('og:type is article', metaContent(html, 'property', 'og:type') === 'article')
  const robots = metaContent(html, 'name', 'robots') ?? ''
  check('not noindex', !/noindex/i.test(robots), `robots="${robots}"`)

  const ld = jsonLd(html)
  check('JSON-LD parses', !ld.some((d) => d['@type'] === '__invalid__'))
  const article = ld.find((d) => ['Article', 'BlogPosting', 'NewsArticle'].includes(d['@type']))
  check('Article JSON-LD present', !!article)
  if (expect && article) check('Article headline is the title', article.headline === expect.title, `got "${article.headline}"`)
  if (article && canon) {
    const id = article.mainEntityOfPage?.['@id']
    check('Article @id matches the canonical URL', !!id && new URL(canon, BASE).href === new URL(id).href, `@id ${id} vs ${canon}`)
  }
  if (expect?.faqs?.length >= 2) check('FAQPage JSON-LD present', ld.some((d) => d['@type'] === 'FAQPage'))

  const content = contentRegion(html)
  check('guide content renders', textOf(content).length > 100, `${textOf(content).length} chars of text`)
  if (expect?.marker) check('content is the posted HTML', content.includes(expect.marker))
  if (expect?.key_takeaways?.length) check('key takeaways render', html.includes('Key takeaways'))
  if (expect?.faqs?.length) check('FAQ section renders', html.includes('Frequently asked questions'))
  if (expect?.sources?.length) check('sources render', html.includes('Sources &amp; references'))
  if (expect?.author_name) check('author byline renders', html.includes(expect.author_name))

  return page
}

/** Internal links and images inside the guide content must resolve. */
async function checkContentLinks(html) {
  const content = contentRegion(html)
  const hrefs = [...new Set([...content.matchAll(/<a\b[^>]*href="([^"#]+)"/gi)].map((m) => decodeEntities(m[1])))]
  const internal = hrefs.filter((h) => h.startsWith('/') || h.startsWith(BASE))
  const external = hrefs.filter((h) => /^https?:/.test(h) && !h.startsWith(BASE))
  for (const href of internal.slice(0, 30)) {
    const r = await get(href)
    check(`internal link ${href} \u2192 200`, r.status === 200, `got ${r.status}`)
  }
  const imgs = [...new Set([...content.matchAll(/<img\b[^>]*src="([^"]+)"/gi)].map((m) => decodeEntities(m[1])))]
  for (const src of imgs.slice(0, 20)) {
    const r = await get(src).catch((e) => ({ status: 0, type: String(e) }))
    check(`image ${src.slice(0, 80)} loads`, r.status === 200 && r.type.startsWith('image/'), `got ${r.status} ${r.type}`)
  }
  console.log(`  \u00b7 ${internal.length} internal link(s), ${external.length} external link(s) (external not fetched), ${imgs.length} image(s)`)
}

// ---------------------------------------------------------------------------
// Modes

async function checkLive(slug) {
  console.log(`Checking live guide "${slug}" on ${BASE}`)

  section('Guide page')
  const page = await checkGuidePage(slug, null)
  if (page.status === 200) {
    section('Links and images in the content')
    await checkContentLinks(page.text)
  }

  section('Listed where readers and crawlers find it')
  const hub = await get('/guides')
  check('/guides hub links to it', hubHasLink(hub.text, slug))
  const sitemap = await get('/sitemap.xml')
  const article = page.status === 200
    ? jsonLd(page.text).find((d) => ['Article', 'BlogPosting', 'NewsArticle'].includes(d['@type']))
    : null
  const publishedMs = article?.datePublished ? Date.parse(article.datePublished) : NaN
  const recent = Number.isNaN(publishedMs) || Date.now() - publishedMs < SITEMAP_GRACE_MS
  if (sitemapHas(sitemap.text, slug)) check('sitemap.xml lists it', true)
  else if (recent) warn('sitemap.xml does not list it yet', `published under an hour ago; ${SITEMAP_NOTE}`)
  else check('sitemap.xml lists it', false, 'published over an hour ago')
}

async function deleteRow(slug) {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) {
    console.log(`  ! no Supabase service credentials: "${slug}" is left as a draft; delete it in the admin`)
    return
  }
  const headers = { apikey: key, Authorization: `Bearer ${key}`, Prefer: 'return=representation' }
  // Only a draft with this exact slug: never anything that went live for real.
  const res = await fetch(
    `${url}/rest/v1/guides?slug=eq.${encodeURIComponent(slug)}&status=eq.draft`,
    { method: 'DELETE', headers }
  )
  const rows = res.ok ? await res.json() : []
  check('temporary guide deleted from the database', res.ok && rows.length === 1, `HTTP ${res.status}, ${rows.length} row(s)`)
}

async function smokeTest() {
  const key = process.env[KEY_ENV]
  if (!key) {
    console.error(`${KEY_ENV} is not set (env or .env.local).`)
    process.exit(1)
  }

  const stamp = new Date().toISOString().replace(/\D/g, '').slice(0, 14)
  const slug = `zz-api-smoke-${stamp}`
  const marker = `smoke-marker-${stamp}`
  const guide = {
    slug,
    title: `API smoke test ${stamp} (temporary)`,
    excerpt: 'Temporary guide created by scripts/check-guides-api.mjs. It is deleted when the check ends.',
    category: 'Lifestyle',
    content_html:
      `<h2>What this is</h2><p data-marker="${marker}">${'This guide checks the publishing pipeline end to end and is removed right after. '.repeat(6)}</p>` +
      '<h2>Where it shows</h2><p>The guide page, the guides hub and the sitemap.</p>' +
      '<p>Related: <a href="/guides">all guides</a>.</p>',
    status: 'published',
    meta_title: `Smoke test ${stamp}`,
    meta_description: 'Temporary guide for the guides API smoke test.',
    author_name: 'Smoke Test Author',
    key_takeaways: ['Created, edited and removed by a script'],
    faqs: [
      { q: 'Is this a real guide?', a: 'No, it is a temporary test.' },
      { q: 'Will it stay?', a: 'No, the script deletes it.' },
    ],
    sources: [{ title: 'Expats Da Nang', url: 'https://www.expatsdanang.com' }],
  }
  const expect = { ...guide, marker }
  console.log(`Smoke test on ${BASE} with temporary guide "${slug}"`)

  let created = false
  let live = false
  try {
    section('1. Auth and validation')
    let r = await api(guide, { dryRun: true })
    if (r.status === 503) {
      check('server has GUIDES_API_KEY configured', false, r.json?.error)
      return
    }
    check('no key \u2192 401', r.status === 401, `got ${r.status}`)
    r = await api(guide, { key: 'not-the-key', dryRun: true })
    check('wrong key \u2192 401', r.status === 401, `got ${r.status}`)
    r = await api(guide, { key: `${key}x`, dryRun: true })
    check('key with an extra character \u2192 401', r.status === 401, `got ${r.status}`)
    r = await api('not json', { key })
    check('non-JSON body \u2192 400', r.status === 400, `got ${r.status}`)
    r = await api({ title: 'Hi', category: 'Food', contentHtml: 'x' }, { key, dryRun: true })
    check(
      'invalid fields \u2192 400 with one issue per field',
      r.status === 400 && Array.isArray(r.json?.issues) && r.json.issues.length >= 4,
      `got ${r.status} ${JSON.stringify(r.json?.issues?.map((i) => i.field))}`
    )
    r = await api({ ...guide, content_html: `<h1>x</h1><script>1</script>${guide.content_html}` }, { key, dryRun: true })
    check('unsafe HTML \u2192 400', r.status === 400, `got ${r.status}`)
    r = await api({ ...guide, slug: 'cost-of-living-da-nang' }, { key, dryRun: true })
    check('hand-built guide slug \u2192 409', r.status === 409, `got ${r.status}`)
    r = await api(guide, { key, dryRun: true })
    check('dry run \u2192 200, would create', r.status === 200 && r.json?.action === 'create', `got ${r.status} ${r.json?.action}`)
    // Asked through the API, not by loading the page: a visit before the guide
    // exists caches a 404 for its URL, which no real publish ever goes through.
    r = await api(guide, { key, dryRun: true })
    check('dry run wrote nothing (still "create")', r.json?.action === 'create', `got ${r.json?.action}`)

    section('2. Publish')
    r = await api(guide, { key })
    created = r.status === 201
    check('create \u2192 201 created', created && r.json?.action === 'created', `got ${r.status} ${JSON.stringify(r.json)}`)
    if (!created) return
    live = true
    check('status is published', r.json.status === 'published')
    check('published_at is set', !!r.json.published_at)
    check('caches revalidated', r.json.revalidated === true)

    const shown = await eventually(() => get(`/guides/${slug}`), (p) => p.status === 200)
    check('guide page goes live', shown.ok, `last status ${shown.result.status}`)
    await checkGuidePage(slug, expect)
    const onHub = await eventually(() => get('/guides'), (p) => hubHasLink(p.text, slug))
    check('/guides hub links to it', onHub.ok)
    check('hub card shows the title', onHub.ok && onHub.result.text.includes(guide.title))
    const inSitemap = await eventually(() => get('/sitemap.xml'), (p) => sitemapHas(p.text, slug), { tries: 4 })
    if (inSitemap.ok) check('sitemap.xml lists it', true)
    else warn('sitemap.xml does not list it yet', SITEMAP_NOTE)

    section('3. Edit (same slug, no status)')
    const editedTitle = `${guide.title} v2`
    r = await api({ ...guide, title: editedTitle, status: undefined }, { key })
    check('update \u2192 200 updated', r.status === 200 && r.json?.action === 'updated', `got ${r.status} ${r.json?.action}`)
    check('still published', r.json?.status === 'published', `got ${r.json?.status}`)
    const edited = await eventually(() => get(`/guides/${slug}`), (p) => h1s(p.text)[0] === editedTitle)
    check('guide page shows the new title', edited.ok, `h1 "${h1s(edited.result.text)[0]}"`)
    const hubEdited = await eventually(() => get('/guides'), (p) => p.text.includes(editedTitle))
    check('hub shows the new title', hubEdited.ok)

    section('4. Unpublish')
    r = await api({ ...guide, title: editedTitle, status: 'draft' }, { key })
    check('unpublish \u2192 200, draft', r.status === 200 && r.json?.status === 'draft', `got ${r.status} ${r.json?.status}`)
    check('caches revalidated', r.json?.revalidated === true)
    live = r.json?.status !== 'draft'
    const gone = await eventually(() => get(`/guides/${slug}`), (p) => p.status === 404)
    check('guide page \u2192 404', gone.ok, `last status ${gone.result.status}`)
    const offHub = await eventually(() => get('/guides'), (p) => !hubHasLink(p.text, slug))
    check('hub no longer links to it', offHub.ok)
    const offSitemap = await eventually(() => get('/sitemap.xml'), (p) => !sitemapHas(p.text, slug), { tries: 4 })
    if (offSitemap.ok) check('sitemap.xml does not list it', true)
    else warn('sitemap.xml still lists it', SITEMAP_NOTE)
  } catch (e) {
    check('smoke test ran without crashing', false, e?.stack ?? String(e))
  } finally {
    if (created) {
      section('5. Cleanup')
      if (live) {
        const r = await api({ ...guide, status: 'draft' }, { key })
        check('temporary guide unpublished', r.json?.status === 'draft', `got ${r.status}`)
      }
      if (KEEP) console.log(`  \u00b7 --keep: "${slug}" left as a draft`)
      else await deleteRow(slug)
    }
  }
}

// ---------------------------------------------------------------------------

await (SLUG ? checkLive(SLUG) : smokeTest())
console.log(`\n${passed} passed, ${failed} failed, ${warnings.length} warning(s)`)
if (failed) console.log(`Failed:\n${failures.map((f) => `  - ${f}`).join('\n')}`)
process.exit(failed ? 1 : 0)
