import MarkdownIt from 'markdown-it'
import footnote from 'markdown-it-footnote'
import container from 'markdown-it-container'
import { escapeHtml, slugify, stripHtml, estimateReadingMinutes } from './utils.mjs'
import { url, site } from './config.mjs'

const CALLOUT_LABELS = {
  note: '笺注',
  warn: '留意',
  todo: '待补全',
}

function createMarkdown() {
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    typographer: false,
    breaks: false,
  })

  md.use(footnote)

  for (const kind of ['note', 'warn', 'todo', 'quote']) {
    md.use(container, kind, {
      render(tokens, idx) {
        const token = tokens[idx]
        const isOpen = token.nesting === 1
        if (kind === 'quote') {
          return isOpen ? '<aside class="pull-quote"><div class="pull-quote-body">\n' : '</div></aside>\n'
        }
        if (isOpen) {
          const rawTitle = token.info.trim().slice(kind.length).trim()
          const title = rawTitle || CALLOUT_LABELS[kind]
          return `<aside class="callout callout-${kind}"><p class="callout-title"><span class="callout-mark" aria-hidden="true"></span>${escapeHtml(title)}</p><div class="callout-body">\n`
        }
        return '</div></aside>\n'
      },
    })
  }

  const defaultLinkOpen =
    md.renderer.rules.link_open ||
    function defaultLinkOpen(tokens, idx, options, env, self) {
      return self.renderToken(tokens, idx, options)
    }

  md.renderer.rules.link_open = function linkOpen(tokens, idx, options, env, self) {
    const token = tokens[idx]
    const hrefIndex = token.attrIndex('href')
    if (hrefIndex >= 0) {
      const href = token.attrs[hrefIndex][1]
      if (/^https?:\/\//i.test(href)) {
        token.attrSet('target', '_blank')
        token.attrSet('rel', 'noopener noreferrer')
        token.attrJoin('class', 'external-link')
      } else if (href.startsWith('/') && !href.startsWith('//')) {
        token.attrs[hrefIndex][1] = url(href)
      }
    }
    return defaultLinkOpen(tokens, idx, options, env, self)
  }

  const defaultImage =
    md.renderer.rules.image ||
    function defaultImage(tokens, idx, options, env, self) {
      return self.renderToken(tokens, idx, options)
    }

  md.renderer.rules.image = function image(tokens, idx, options, env, self) {
    const token = tokens[idx]
    const src = token.attrGet('src')
    if (src && src.startsWith('/') && !src.startsWith('//')) {
      token.attrSet('src', url(src))
    }
    token.attrSet('loading', 'lazy')
    token.attrSet('decoding', 'async')
    return defaultImage(tokens, idx, options, env, self)
  }

  return md
}

const md = createMarkdown()

function inlineText(inlineToken) {
  if (!inlineToken || !Array.isArray(inlineToken.children)) return ''
  const parts = []
  for (const child of inlineToken.children) {
    if (child.type === 'text' || child.type === 'code_inline') parts.push(child.content)
    else if (child.type === 'softbreak' || child.type === 'hardbreak') parts.push(' ')
    else if (child.type === 'image') parts.push(child.content || '')
  }
  return parts.join('').replace(/\s+/g, ' ').trim()
}

function makeHeadingId(title, used) {
  const base = slugify(title, 'section')
  const count = used.get(base) || 0
  used.set(base, count + 1)
  return count === 0 ? base : `${base}-${count + 1}`
}

export function renderMarkdown(source = '') {
  const env = {}
  const tokens = md.parse(String(source), env)
  const toc = []
  const used = new Map()

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i]
    if (token.type !== 'heading_open') continue
    if (!['h1', 'h2', 'h3'].includes(token.tag)) continue
    const inline = tokens[i + 1]
    const title = inlineText(inline)
    const id = makeHeadingId(title, used)
    token.attrSet('id', id)
    if (inline && Array.isArray(inline.children)) {
      inline.children.push({
        type: 'html_inline',
        content: `<a class="heading-anchor" href="#${encodeURIComponent(id)}" aria-label="链接到本节" tabindex="-1">#</a>`,
        level: 0,
      })
    }
    if (token.tag === 'h2' || token.tag === 'h3') {
      toc.push({ level: Number(token.tag.slice(1)), title: title || '未命名小节', id })
    }
  }

  const html = md.renderer.render(tokens, md.options, env)
  const plain = stripHtml(html)
  return {
    html,
    toc,
    plain,
    minutes: estimateReadingMinutes(plain),
  }
}

export function renderInline(source = '') {
  return md.renderInline(String(source), {})
}

export function externalLink(href, label, attrs = '') {
  return `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="external-link"${attrs ? ` ${attrs}` : ''}>${label}</a>`
}

export const siteOrigin = site.url
