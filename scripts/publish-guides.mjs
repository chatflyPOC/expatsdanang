#!/usr/bin/env node
/**
 * Post guide JSON files to the Guides API (docs/guides-api.md).
 *
 *   node scripts/publish-guides.mjs [--base URL] [--publish] [--yes] file.json …
 *
 * Every file is dry-run first and nothing is written unless all of them pass.
 * Without --yes it stops there. --publish sends status "published"; without it
 * a file's own status is used, and an existing guide keeps the one it has.
 *
 * The key is read from GUIDES_API_KEY or .env.local. When neither has one the
 * request goes out without it, for environments whose proxy adds the header.
 */
import { existsSync, readFileSync } from 'node:fs'

const args = process.argv.slice(2)
const take = (flag) => {
  const i = args.indexOf(flag)
  return i === -1 ? undefined : args.splice(i, 2)[1]
}
const has = (flag) => {
  const i = args.indexOf(flag)
  return i !== -1 && !!args.splice(i, 1)
}
const base = (take('--base') ?? 'https://www.expatsdanang.com').replace(/\/$/, '')
const publish = has('--publish')
const write = has('--yes')

let key = process.env.GUIDES_API_KEY
if (!key && existsSync('.env.local')) {
  key = readFileSync('.env.local', 'utf8').match(/^\s*GUIDES_API_KEY\s*=\s*"?([^"\r\n]+)"?\s*$/m)?.[1]
}

async function send(guide, dryRun) {
  const res = await fetch(`${base}/api/guides${dryRun ? '?dry_run=1' : ''}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json', ...(key ? { authorization: `Bearer ${key}` } : {}) },
    body: JSON.stringify(guide),
  })
  const body = await res.json().catch(() => ({}))
  console.log(`${res.ok ? '✓' : '✗'} ${dryRun ? 'dry run' : 'write  '} ${guide.slug} → ${res.status} ${body.action ?? body.error ?? ''}`)
  if (body.issues) console.log(body.issues)
  return res.ok
}

if (!args.length) {
  console.error('No files given.')
  process.exit(1)
}
const guides = args.map((f) => ({ ...JSON.parse(readFileSync(f, 'utf8')), ...(publish ? { status: 'published' } : {}) }))

let ok = true
for (const g of guides) ok = (await send(g, true)) && ok
if (!ok) {
  console.error('A dry run failed; nothing was written.')
  process.exit(1)
}
if (!write) {
  console.log('Dry run only. Add --yes to write.')
  process.exit(0)
}
for (const g of guides) ok = (await send(g, false)) && ok
process.exit(ok ? 0 : 1)
