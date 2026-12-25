import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import matter from 'gray-matter'
import { site, url, TERM_ORDER, TERMS } from './config.mjs'
import { renderMarkdown } from './markdown.mjs'
import { formatDateDot, slugify } from './utils.mjs'

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
export const CONTENT_DIR = path.join(ROOT, 'content')

export const CATEGORIES = {
  event: {
    key: 'event',
    label: '重大活动',
    volume: '卷一',
    en: 'MAJOR EVENTS',
    href: '/events/',
    dir: 'events',
    description: '四年里那些被写进日程表、后来被写进记忆里的大事。按时间顺序排列，从 2025 年提前招开始。',
  },
  artifact: {
    key: 'artifact',
    label: '文物手记',
    volume: '卷二',
    en: 'ARTIFACT NOTES',
    href: '/artifacts/',
    dir: 'artifacts',
    description: '不是每一件重要的东西都摆在荣誉柜里。粉笔头、小纸条、饭卡、班服——这里为它们编号、建档、写手记。',
  },
  class: {
    key: 'class',
    label: '班级档案',
    volume: '卷四',
    en: 'CLASS FILES',
    href: '/classes/',
    dir: 'classes',
    description: 'A6 与 A7，两间教室，两群把四年过成不同形状的人。',
  },
  page: {
    key: 'page',
    label: '本站',
    volume: '附卷',
    en: 'ABOUT THE WIKI',
    href: '/',
    dir: 'pages',
    description: '',
  },
}

const GROUP_ORDER = { event: 0, artifact: 1, class: 2, page: 3 }

function readMarkdownFiles(dir) {
  if (!fs.existsSync(dir)) return []
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((item) => item.isFile() && item.name.endsWith('.md'))
    .map((item) => path.join(dir, item.name))
    .sort((a, b) => a.localeCompare(b, 'en'))
}

function normalizeDate(value) {
  if (!value) return ''
  if (value instanceof Date) return value.toISOString().slice(0, 10)
  return String(value).trim()
}

function asArray(value) {
  if (!value) return []
  return Array.isArray(value) ? value : [value]
}

function normalizeSources(list) {
  return asArray(list).map((item) => {
    if (typeof item === 'string') return { title: item, url: '', publisher: '', date: '' }
    return {
      title: String(item.title || '未命名来源'),
      publisher: String(item.publisher || ''),
      date: String(item.date || ''),
      url: String(item.url || ''),
    }
  })
}

function assertField(condition, message) {
  if (!condition) throw new Error(`[content] ${message}`)
}

function buildEntry(data, body, meta) {
  const category = CATEGORIES[meta.type]
  const fileBase = path.basename(meta.filePath, '.md')
  const slug = slugify(String(data.slug || fileBase), fileBase)
  const title = String(data.title || '').trim()
  assertField(title, `${meta.relativePath} 缺少 title`)
  const summary = String(data.summary || '').trim()
  const updated = normalizeDate(data.updated) || site.launchDate
  const date = normalizeDate(data.date)
  const dateLabel = String(data.dateLabel || (date ? formatDateDot(date) : '')).trim()

  let term = String(data.term || '').trim()
  if (meta.type === 'event') {
    assertField(term && TERM_ORDER.includes(term), `${meta.relativePath} 的 term 必须是：${TERM_ORDER.join(' / ')}`)
  }
  const grade = data.grade ? String(data.grade) : term ? TERMS[term]?.grade || '' : ''

  const rendered = renderMarkdown(body)
  const urlPath = meta.type === 'page' ? `/${slug}/` : `${category.href}${slug}/`

  return {
    ...data,
    type: meta.type,
    slug,
    title,
    subtitle: String(data.subtitle || '').trim(),
    kicker: String(data.kicker || '').trim(),
    summary: summary || rendered.plain.slice(0, 110),
    body,
    html: rendered.html,
    toc: rendered.toc,
    plain: rendered.plain,
    minutes: rendered.minutes,
    updated,
    updatedLabel: formatDateDot(updated),
    date,
    dateLabel,
    sortDate: normalizeDate(data.sortDate) || date || updated,
    term,
    grade,
    author: String(data.author || site.author),
    changeNote: String(data.changeNote || '创建条目'),
    tags: asArray(data.tags).map(String),
    aliases: asArray(data.aliases).map(String),
    sources: normalizeSources(data.sources),
    related: asArray(data.related).map(String),
    infobox: asArray(data.infobox).filter((row) => row && row.label),
    status: String(data.status || (meta.type === 'artifact' ? '馆藏手记' : meta.type === 'event' ? '待校对' : '持续编写')),
    statusTone: String(data.statusTone || (meta.type === 'event' ? 'draft' : meta.type === 'artifact' ? 'archive' : 'open')),
    featured: Boolean(data.featured),
    featuredOrder: Number(data.featuredOrder || 0),
    urlPath,
    href: url(urlPath),
    filePath: meta.relativePath,
  }
}

export function loadContent() {
  const entries = []
  const pages = []
  const knownUrls = new Set()

  for (const type of ['event', 'artifact', 'class', 'page']) {
    const dir = path.join(CONTENT_DIR, CATEGORIES[type].dir)
    for (const fullPath of readMarkdownFiles(dir)) {
      const relativePath = path.relative(ROOT, fullPath).split(path.sep).join('/')
      const raw = fs.readFileSync(fullPath, 'utf8')
      const parsed = matter(raw)
      if (parsed.data.draft === true) continue
      const entry = buildEntry(parsed.data, parsed.content.trim(), { type, filePath: fullPath, relativePath })
      if (knownUrls.has(entry.urlPath)) {
        throw new Error(`[content] 条目地址重复：${entry.urlPath}（${relativePath}）`)
      }
      knownUrls.add(entry.urlPath)
      if (type === 'page') pages.push(entry)
      else entries.push(entry)
    }
  }

  const catalogSeen = new Map()
  for (const entry of entries) {
    if (entry.type !== 'artifact' || !entry.catalog) continue
    if (catalogSeen.has(entry.catalog)) {
      throw new Error(`[content] 馆藏编号重复：${entry.catalog}（${catalogSeen.get(entry.catalog)} 与 ${entry.filePath}）`)
    }
    catalogSeen.set(entry.catalog, entry.filePath)
  }

  const allBySlug = new Map()
  for (const entry of [...entries, ...pages]) {
    assertField(!allBySlug.has(entry.slug), `slug 重复：${entry.slug}`)
    allBySlug.set(entry.slug, entry)
  }
  for (const entry of entries) {
    for (const relatedSlug of entry.related) {
      assertField(allBySlug.has(relatedSlug), `${entry.filePath} 的 related 指向不存在的条目：${relatedSlug}`)
    }
  }

  entries.sort((a, b) => {
    if (GROUP_ORDER[a.type] !== GROUP_ORDER[b.type]) return GROUP_ORDER[a.type] - GROUP_ORDER[b.type]
    if (a.type === 'event') {
      return a.sortDate.localeCompare(b.sortDate) || a.title.localeCompare(b.title, 'zh-CN')
    }
    if (a.type === 'artifact') {
      return String(a.catalog || '').localeCompare(String(b.catalog || ''), 'en') || a.title.localeCompare(b.title, 'zh-CN')
    }
    return (Number(a.order) || 99) - (Number(b.order) || 99) || a.title.localeCompare(b.title, 'zh-CN')
  })

  pages.sort((a, b) => (Number(a.order) || 99) - (Number(b.order) || 99) || a.title.localeCompare(b.title, 'zh-CN'))

  return { entries, pages, bySlug: allBySlug }
}

export function contentStats(entries, pages) {
  const events = entries.filter((entry) => entry.type === 'event')
  const artifacts = entries.filter((entry) => entry.type === 'artifact')
  const classes = entries.filter((entry) => entry.type === 'class')
  const lastUpdated = [...entries, ...pages]
    .map((entry) => entry.updated)
    .filter(Boolean)
    .sort()
    .at(-1)
  return {
    total: entries.length + pages.length,
    articles: entries.length,
    events: events.length,
    artifacts: artifacts.length,
    classes: classes.length,
    pages: pages.length,
    lastUpdated,
    lastUpdatedLabel: lastUpdated ? formatDateDot(lastUpdated) : site.launchLabel,
  }
}

export function sortForChanges(items) {
  return [...items].sort((a, b) => {
    const dateCmp = b.updated.localeCompare(a.updated)
    if (dateCmp) return dateCmp
    if (a.type !== b.type) return GROUP_ORDER[a.type] - GROUP_ORDER[b.type]
    if (a.type === 'event') return b.sortDate.localeCompare(a.sortDate)
    if (a.type === 'artifact') return String(b.catalog || '').localeCompare(String(a.catalog || ''), 'en')
    if (a.type === 'class') return (Number(b.order) || 99) - (Number(a.order) || 99)
    return (Number(a.order) || 99) - (Number(b.order) || 99)
  })
}

export function buildSearchIndex(entries, pages) {
  const toDoc = (entry) => {
    const category = CATEGORIES[entry.type]
    const label = entry.type === 'page' ? entry.kicker || '本站' : category.label
    return {
      id: `${entry.type}:${entry.slug}`,
      title: entry.title,
      subtitle: entry.subtitle || entry.summary,
      href: entry.href,
      category: label,
      categoryKey: entry.type,
      catalog: entry.catalog || '',
      date: entry.type === 'event' ? entry.dateLabel : entry.updatedLabel,
      summary: entry.summary,
      tags: entry.tags,
      aliases: entry.aliases,
      body: entry.plain,
    }
  }
  return [...entries, ...pages].map(toDoc)
}
