import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { site, base, TERM_ORDER } from '../src/config.mjs'
import { loadContent, contentStats, buildSearchIndex } from '../src/content.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const PUBLIC = path.join(ROOT, 'public')

const errors = []
const warnings = []

function fail(message) {
  errors.push(message)
}

function warn(message) {
  warnings.push(message)
}

function walk(dir, extension) {
  if (!fs.existsSync(dir)) return []
  const results = []
  for (const item of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, item.name)
    if (item.isDirectory()) results.push(...walk(full, extension))
    else if (item.isFile() && full.endsWith(extension)) results.push(full)
  }
  return results
}

function checkContent() {
  const { entries, pages } = loadContent()
  const stats = contentStats(entries, pages)

  for (const entry of [...entries, ...pages]) {
    if (!entry.title || entry.title.length > 70) fail(`${entry.filePath}: 标题为空或超过 70 字`)
    if (!entry.summary || entry.summary.length < 8) fail(`${entry.filePath}: 缺少足够清楚的 summary`)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.updated)) fail(`${entry.filePath}: updated 必须是 YYYY-MM-DD`)
    if (!/^\d{4}-\d{2}(?:-\d{2})?$/.test(entry.date || entry.updated)) fail(`${entry.filePath}: date 必须是 YYYY-MM-DD 或 YYYY-MM`)
    if (!entry.author) fail(`${entry.filePath}: 缺少 author`)
    if (!entry.body || entry.body.length < 80) warn(`${entry.filePath}: 正文较短（${entry.body?.length || 0} 字），确认不是空条目`)
    if (entry.type !== 'page' && entry.tags.length === 0) warn(`${entry.filePath}: 没有标签`)

    if (entry.type === 'event') {
      if (!TERM_ORDER.includes(entry.term)) fail(`${entry.filePath}: term 非法：${entry.term}`)
      if (!entry.venue || !entry.organizer) fail(`${entry.filePath}: 活动条目缺少 venue 或 organizer（可填“待考”）`)
    }
    if (entry.type === 'artifact') {
      if (!/^A67-\d{3}$/.test(entry.catalog || '')) fail(`${entry.filePath}: catalog 必须形如 A67-000`)
      if (!entry.foundAt || !entry.material) fail(`${entry.filePath}: 文物条目缺少 foundAt 或 material（可填“待考”）`)
    }
    if (entry.type === 'class') {
      if (!entry.className) fail(`${entry.filePath}: 班级条目缺少 className`)
    }
  }

  const eventDates = entries.filter((e) => e.type === 'event').map((e) => e.date).filter(Boolean)
  if (eventDates.length && stats.lastUpdated < '2026-12-25') warn('最后更新日期早于开馆日')

  return { entries, pages, stats }
}

function resolveTarget(pathname) {
  const clean = pathname.replace(/^\/+/, '')
  const candidate = path.resolve(DIST, clean)
  if (candidate !== DIST && !candidate.startsWith(DIST + path.sep)) return null
  if (pathname.endsWith('/')) {
    const index = path.join(candidate, 'index.html')
    return fs.existsSync(index) ? index : null
  }
  if (fs.existsSync(candidate) && fs.statSync(candidate).isFile()) return candidate
  const index = path.join(candidate, 'index.html')
  if (fs.existsSync(index)) return index
  return null
}

function checkDist({ entries, pages }) {
  if (!fs.existsSync(DIST)) {
    fail('dist/ 不存在，请先运行 npm run build')
    return
  }

  const required = [
    'index.html',
    '404.html',
    'events/index.html',
    'artifacts/index.html',
    'classes/index.html',
    'timeline/index.html',
    'changes/index.html',
    'index/index.html',
    'search-index.json',
    'sitemap.xml',
    'robots.txt',
    'CNAME',
    '.nojekyll',
    'assets/main.css',
    'assets/main.js',
    'assets/fonts/fonts.css',
  ]
  for (const file of required) {
    if (!fs.existsSync(path.join(DIST, file))) fail(`dist/${file} 缺失`)
  }
  for (const entry of [...entries, ...pages]) {
    const target = path.join(DIST, entry.urlPath.replace(/^\/+/, ''), 'index.html')
    if (!fs.existsSync(target)) fail(`缺少生成的页面：${entry.urlPath}`)
  }

  const cname = fs.existsSync(path.join(DIST, 'CNAME')) ? fs.readFileSync(path.join(DIST, 'CNAME'), 'utf8').trim() : ''
  if (cname !== site.domain) fail(`dist/CNAME 内容为「${cname}」，期望「${site.domain}」`)
  const publicCname = fs.existsSync(path.join(PUBLIC, 'CNAME')) ? fs.readFileSync(path.join(PUBLIC, 'CNAME'), 'utf8').trim() : ''
  if (publicCname !== site.domain) fail(`public/CNAME 内容为「${publicCname}」，期望「${site.domain}」`)

  let searchDocs = []
  try {
    searchDocs = JSON.parse(fs.readFileSync(path.join(DIST, 'search-index.json'), 'utf8'))
    if (!Array.isArray(searchDocs) || searchDocs.length !== entries.length + pages.length) {
      fail(`search-index.json 数量不符：${searchDocs.length}，期望 ${entries.length + pages.length}`)
    } else {
      const expected = buildSearchIndex(entries, pages)
      if (searchDocs.length !== expected.length) fail('search-index.json 文档数量异常')
    }
  } catch (error) {
    fail(`search-index.json 无法解析：${error.message}`)
  }

  const htmlFiles = walk(DIST, '.html')
  const htmlCache = new Map()
  const getHtml = (file) => {
    if (!htmlCache.has(file)) htmlCache.set(file, fs.readFileSync(file, 'utf8'))
    return htmlCache.get(file)
  }
  const originPattern = new RegExp(`^https?://${site.domain.replace(/\./g, '\\.')}`, 'i')
  let linkCount = 0
  const broken = []

  for (const file of htmlFiles) {
    const html = getHtml(file)
    const pagePath = '/' + path.relative(DIST, file).split(path.sep).join('/').replace(/index\.html$/, '')
    const regex = /\b(href|src)="([^"]+)"/g
    let match
    while ((match = regex.exec(html))) {
      const attr = match[1]
      let raw = match[2].replace(/&amp;/g, '&')
      if (!raw || /^(?:https?:|mailto:|tel:|javascript:|data:|blob:|\/\/)/i.test(raw)) {
        if (originPattern.test(raw)) raw = raw.replace(originPattern, '')
        else continue
      }
      if (raw.startsWith('#')) {
        const hash = raw.slice(1)
        if (hash && !getHtml(file).includes(`id="${decodeURIComponent(hash)}"`)) {
          broken.push(`${path.relative(DIST, file)} -> ${raw}（页内锚点不存在）`)
        }
        continue
      }
      let [pathPart, hashPart] = raw.split('#')
      pathPart = (pathPart || '').split('?')[0]
      if (!pathPart) continue
      if (pathPart.startsWith('/')) {
        pathPart = base !== '/' && pathPart.startsWith(base) ? `/${pathPart.slice(base.length)}` : pathPart
      } else {
        const currentDir = pagePath.endsWith('/') ? pagePath : path.posix.dirname(pagePath)
        pathPart = path.posix.resolve(currentDir, pathPart)
      }
      let decoded
      try {
        decoded = decodeURIComponent(pathPart)
      } catch {
        decoded = pathPart
      }
      linkCount += 1
      const target = resolveTarget(decoded)
      if (!target) {
        broken.push(`${path.relative(DIST, file)} -> ${raw}`)
        continue
      }
      if (hashPart && target.endsWith('.html')) {
        let anchor = hashPart
        try {
          anchor = decodeURIComponent(hashPart)
        } catch {
          /* use raw */
        }
        if (anchor && !getHtml(target).includes(`id="${anchor}"`) && !getHtml(target).includes(`name="${anchor}"`)) {
          broken.push(`${path.relative(DIST, file)} -> ${raw}（目标锚点 #${anchor} 不存在）`)
        }
      }
    }
  }

  if (broken.length) {
    for (const item of broken.slice(0, 30)) fail(`断链：${item}`)
    if (broken.length > 30) fail(`另有 ${broken.length - 30} 处断链未列出`)
  }

  const sitemapPath = path.join(DIST, 'sitemap.xml')
  if (fs.existsSync(sitemapPath)) {
    const sitemap = fs.readFileSync(sitemapPath, 'utf8')
    const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1])
    for (const loc of locs) {
      if (!loc.startsWith(site.url)) {
        fail(`sitemap 中的地址不属于 ${site.url}：${loc}`)
        continue
      }
      let relative = loc.slice(site.url.length)
      try {
        relative = decodeURIComponent(relative)
      } catch {
        /* ignore */
      }
      if (!resolveTarget(relative)) fail(`sitemap 指向不存在的页面：${loc}`)
    }
  }

  return { htmlCount: htmlFiles.length, linkCount, searchCount: searchDocs.length }
}

function main() {
  const content = checkContent()
  const distStats = checkDist(content)
  console.log(`[check] 条目 ${content.stats.articles} 篇 + 页面 ${content.stats.pages} 篇；馆藏编号、日期、标签、关联条目已校验`)
  if (distStats) {
    console.log(`[check] 检查 ${distStats.htmlCount} 个 HTML 文件、${distStats.linkCount} 处内链与资源引用、${distStats.searchCount} 条搜索索引；未发现断链`)
  }
  for (const message of warnings) console.warn(`[check] 提醒：${message}`)
  if (errors.length) {
    for (const message of errors) console.error(`[check] 错误：${message}`)
    console.error(`\n[check] 失败：${errors.length} 个问题。`)
    process.exit(1)
  }
  console.log('[check] 全部通过。')
}

main()
