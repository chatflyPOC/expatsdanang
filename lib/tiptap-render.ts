/**
 * Renders a TipTap JSON document to HTML on the server, for guides written by
 * outside businesses.
 *
 * Why not accept the editor's HTML: anything posted to the API can be forged,
 * and sanitising arbitrary HTML is a parser-differential problem. Building the
 * HTML from the document structure instead means only the nodes and marks
 * listed here can ever come out, every text node is escaped, and every URL is
 * checked — there is no input that turns into a <script> or an onerror.
 */

type Mark = { type?: unknown; attrs?: Record<string, unknown> }
type Node = {
  type?: unknown
  text?: unknown
  attrs?: Record<string, unknown>
  marks?: Mark[]
  content?: Node[]
}

export interface RenderOptions {
  /** Image src must start with this prefix (our upload bucket). */
  imagePrefix: string
}

export interface RenderResult {
  html: string
  words: number
  links: number
  images: number
}

const MAX_DEPTH = 20

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

function safeHttpUrl(value: unknown): string | null {
  if (typeof value !== 'string' || value.length > 2000) return null
  try {
    const url = new URL(value)
    return url.protocol === 'https:' || url.protocol === 'http:' ? url.toString() : null
  } catch {
    return null
  }
}

export function renderTiptapDoc(doc: unknown, opts: RenderOptions): RenderResult {
  const stats = { words: 0, links: 0, images: 0 }

  function renderText(node: Node): string {
    const raw = typeof node.text === 'string' ? node.text : ''
    stats.words += raw.split(/\s+/).filter(Boolean).length
    let out = escapeHtml(raw)
    const marks = Array.isArray(node.marks) ? node.marks : []
    // Links wrap outermost so a bold link still reads as one anchor.
    let href: string | null = null
    for (const mark of marks) {
      switch (mark?.type) {
        case 'bold':
          out = `<strong>${out}</strong>`
          break
        case 'italic':
          out = `<em>${out}</em>`
          break
        case 'underline':
          out = `<u>${out}</u>`
          break
        case 'link':
          href = safeHttpUrl(mark.attrs?.href)
          break
        // Any other mark (code, strike, highlight…) is dropped, text kept.
      }
    }
    if (href) {
      stats.links += 1
      out = `<a href="${escapeHtml(href)}" target="_blank" rel="sponsored noopener noreferrer">${out}</a>`
    }
    return out
  }

  function renderChildren(node: Node, depth: number): string {
    if (!Array.isArray(node.content) || depth > MAX_DEPTH) return ''
    return node.content.map((child) => renderNode(child, depth + 1)).join('')
  }

  function renderNode(node: Node, depth: number): string {
    if (!node || typeof node !== 'object') return ''
    const inner = () => renderChildren(node, depth)
    switch (node.type) {
      case 'doc':
        return inner()
      case 'paragraph': {
        const body = inner()
        return body ? `<p>${body}</p>` : ''
      }
      case 'heading': {
        // h1 is the page title, so the article body starts at h2.
        const level = node.attrs?.level === 3 ? 3 : 2
        const body = inner()
        return body ? `<h${level}>${body}</h${level}>` : ''
      }
      case 'text':
        return renderText(node)
      case 'hardBreak':
        return '<br>'
      case 'bulletList':
        return `<ul>${inner()}</ul>`
      case 'orderedList':
        return `<ol>${inner()}</ol>`
      case 'listItem':
        return `<li>${inner()}</li>`
      case 'blockquote':
        return `<blockquote>${inner()}</blockquote>`
      case 'horizontalRule':
        return '<hr>'
      case 'image': {
        const src = safeHttpUrl(node.attrs?.src)
        if (!src || !src.startsWith(opts.imagePrefix)) return ''
        stats.images += 1
        const alt = typeof node.attrs?.alt === 'string' ? node.attrs.alt.slice(0, 200) : ''
        return `<img src="${escapeHtml(src)}" alt="${escapeHtml(alt)}" loading="lazy">`
      }
      default:
        // Unknown block: keep its text, drop the wrapper.
        return inner()
    }
  }

  const html = renderNode(doc as Node, 0)
  return { html, ...stats }
}

/**
 * Forces every link in a sponsored guide to rel="sponsored".
 *
 * The renderer above already does this, but an admin may later edit the guide
 * in the TipTap editor, whose Link extension rewrites rel to its own default
 * (noopener noreferrer nofollow). Google requires paid links to be marked, so
 * the guide page applies this on every render rather than trusting storage.
 */
export function markLinksSponsored(html: string): string {
  return html.replace(/<a\b([^>]*)>/gi, (_m, attrs: string) => {
    const cleaned = attrs.replace(/\s+rel\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    return `<a${cleaned} rel="sponsored noopener noreferrer">`
  })
}
