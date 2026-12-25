import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { site, url, absoluteUrl } from '../src/config.mjs'
import { loadContent, contentStats, buildSearchIndex } from '../src/content.mjs'
import {
  homePage,
  eventsPage,
  artifactsPage,
  classesPage,
  timelinePage,
  changesPage,
  indexPage,
  articlePage,
  docPage,
  notFoundPage,
  registerEntries,
} from '../src/pages.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const PUBLIC = path.join(ROOT, 'public')
const STYLE_DIR = path.join(ROOT, 'src', 'styles')
const STYLE_ORDER = [
  'tokens.css',
  'base.css',
  'layout.css',
  'components.css',
  'home.css',
  'pages.css',
  'article.css',
  'responsive.css',
]

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true })
}

function writeDist(relativePath, content) {
  const fullPath = path.join(DIST, relativePath)
  ensureDir(path.dirname(fullPath))
  fs.writeFileSync(fullPath, content, 'utf8')
  return fullPath
}

function buildFonts() {
  const fontsDir = path.join(DIST, 'assets', 'fonts')
  ensureDir(fontsDir)
  const notoSourceDir = path.join(ROOT, 'node_modules', '@fontsource', 'noto-serif-sc')
  const notoOutDir = path.join(fontsDir, 'noto-serif-sc')
  ensureDir(notoOutDir)

  const faces = []
  let copied = 0

  for (const weight of ['700', '900']) {
    const cssPath = path.join(notoSourceDir, `${weight}.css`)
    if (!fs.existsSync(cssPath)) {
      throw new Error(`缺少字体 CSS：${cssPath}。请先运行 npm install（会安装 @fontsource/noto-serif-sc）。`)
    }
    const css = fs.readFileSync(cssPath, 'utf8')
    const blockRegex = /@font-face\s*\{([\s\S]*?)\}/g
    let match
    while ((match = blockRegex.exec(css))) {
      const block = match[1]
      const srcMatch = /src:\s*url\(\.\/files\/([^)]+?\.woff2)\)[^;]*;/.exec(block)
      if (!srcMatch) continue
      const file = srcMatch[1]
      const sourceFile = path.join(notoSourceDir, 'files', file)
      if (!fs.existsSync(sourceFile)) continue
      fs.copyFileSync(sourceFile, path.join(notoOutDir, file))
      copied += 1
      const cleaned = block.replace(srcMatch[0], `src: url('./noto-serif-sc/${file}') format('woff2');`)
      faces.push(`@font-face {${cleaned.trim()}}`)
    }
  }

  const newsSourceDir = path.join(ROOT, 'node_modules', '@fontsource-variable', 'newsreader')
  const newsOutDir = path.join(fontsDir, 'newsreader')
  ensureDir(newsOutDir)
  const newsFaces = [
    ['normal', 'newsreader-latin-wght-normal.woff2'],
    ['italic', 'newsreader-latin-wght-italic.woff2'],
  ]
  for (const [style, file] of newsFaces) {
    const sourceFile = path.join(newsSourceDir, 'files', file)
    if (!fs.existsSync(sourceFile)) {
      throw new Error(`缺少字体文件：${sourceFile}。请先运行 npm install。`)
    }
    fs.copyFileSync(sourceFile, path.join(newsOutDir, file))
    faces.unshift(
      `@font-face { font-family: 'Newsreader Variable'; font-style: ${style}; font-display: swap; font-weight: 200 800; src: url('./newsreader/${file}') format('woff2-variations'); }`,
    )
  }

  for (const [sourceName, targetName] of [
    ['LICENSE', 'OFL-NotoSerifSC.txt'],
    ['../@fontsource-variable/newsreader/LICENSE', 'OFL-Newsreader.txt'],
  ]) {
    const source = path.join(notoSourceDir, sourceName)
    if (fs.existsSync(source)) fs.copyFileSync(source, path.join(fontsDir, targetName))
  }

  writeDist('assets/fonts/fonts.css', `/* Self-hosted fonts: Newsreader (OFL) + Noto Serif SC (OFL) */\n${faces.join('\n')}\n`)
  return { copied, faces: faces.length }
}

function buildStyles() {
  const css = STYLE_ORDER.map((file) => {
    const fullPath = path.join(STYLE_DIR, file)
    if (!fs.existsSync(fullPath)) throw new Error(`缺少样式文件：${fullPath}`)
    return `/* ===== ${file} ===== */\n${fs.readFileSync(fullPath, 'utf8').trim()}`
  }).join('\n\n')
  writeDist('assets/main.css', css)
  return Buffer.byteLength(css, 'utf8')
}

function buildClient() {
  const source = path.join(ROOT, 'src', 'client', 'main.js')
  if (!fs.existsSync(source)) throw new Error(`缺少前端脚本：${source}`)
  const js = fs.readFileSync(source, 'utf8')
  writeDist('assets/main.js', js)
  return Buffer.byteLength(js, 'utf8')
}

function buildSitemap({ entries, pages, stats }) {
  const staticPaths = ['/', '/events/', '/artifacts/', '/classes/', '/timeline/', '/changes/', '/index/']
  const urls = new Map()
  for (const staticPath of staticPaths) {
    urls.set(staticPath, stats.lastUpdated || site.launchDate)
  }
  for (const entry of [...entries, ...pages]) {
    urls.set(entry.urlPath, entry.updated || site.launchDate)
  }
  const lines = []
  for (const [relativePath, lastmod] of urls) {
    const loc = encodeURI(`${site.url}${relativePath}`)
    lines.push(`  <url><loc>${loc}</loc><lastmod>${lastmod}</lastmod></url>`)
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${lines.join('\n')}\n</urlset>\n`
}

function main() {
  const startedAt = Date.now()
  fs.rmSync(DIST, { recursive: true, force: true })
  ensureDir(DIST)

  if (!fs.existsSync(PUBLIC)) throw new Error('缺少 public/ 目录')
  fs.cpSync(PUBLIC, DIST, { recursive: true })
  if (!fs.existsSync(path.join(DIST, '.nojekyll'))) writeDist('.nojekyll', '')

  const cnamePath = path.join(DIST, 'CNAME')
  if (!fs.existsSync(cnamePath)) {
    writeDist('CNAME', `${site.domain}\n`)
  }
  const cname = fs.readFileSync(cnamePath, 'utf8').trim()
  if (cname !== site.domain) {
    console.warn(`[build] 注意：public/CNAME 为 ${cname}，与 site.domain（${site.domain}）不一致`)
  }
  if (!fs.existsSync(path.join(DIST, 'og-cover.png'))) {
    console.warn('[build] 提示：缺少 public/og-cover.png，社交分享图将 404；可运行 npm run og 生成。')
  }

  const fontStats = buildFonts()
  const cssBytes = buildStyles()
  const jsBytes = buildClient()

  const { entries, pages } = loadContent()
  registerEntries(entries, pages)
  const stats = contentStats(entries, pages)

  const written = []
  const emitPage = (relativePath, html) => {
    writeDist(relativePath, html)
    written.push(relativePath)
  }

  emitPage('index.html', homePage({ entries, pages }))
  emitPage('events/index.html', eventsPage({ entries, pages }))
  emitPage('artifacts/index.html', artifactsPage({ entries, pages }))
  emitPage('classes/index.html', classesPage({ entries, pages }))
  emitPage('timeline/index.html', timelinePage({ entries, pages }))
  emitPage('changes/index.html', changesPage({ entries, pages }))
  emitPage('index/index.html', indexPage({ entries, pages }))
  emitPage('404.html', notFoundPage())

  for (const entry of entries) {
    const target = `${entry.urlPath.replace(/^\/+/, '')}index.html`
    emitPage(target, articlePage({ entry, allEntries: entries }))
  }
  for (const page of pages) {
    const target = `${page.urlPath.replace(/^\/+/, '')}index.html`
    emitPage(target, docPage({ entry: page, allEntries: entries }))
  }

  const searchIndex = buildSearchIndex(entries, pages)
  writeDist('search-index.json', JSON.stringify(searchIndex))
  writeDist('sitemap.xml', buildSitemap({ entries, pages, stats }))
  writeDist(
    'robots.txt',
    `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`,
  )

  const elapsed = Date.now() - startedAt
  console.log(
    `[build] ${written.length} 个页面 · ${stats.articles} 篇条目 + ${stats.pages} 个说明页 · ${searchIndex.length} 条搜索文档 · ${fontStats.faces} 个字体分片（${fontStats.copied} 个 Noto 分片）`,
  )
  console.log(`[build] CSS ${(cssBytes / 1024).toFixed(1)} KB · JS ${(jsBytes / 1024).toFixed(1)} KB · 输出 ${path.relative(process.cwd(), DIST) || 'dist'}/ · ${elapsed} ms`)
  console.log(`[build] 域名：${site.domain} · 规范地址：${absoluteUrl('/')}`)
}

main()
