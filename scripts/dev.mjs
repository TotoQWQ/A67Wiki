import fs from 'node:fs'
import path from 'node:path'
import http from 'node:http'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const DIST = path.join(ROOT, 'dist')
const PORT = Number(process.env.PORT || 4173)
const HOST = process.env.HOST || '127.0.0.1'

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.xml': 'application/xml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.md': 'text/markdown; charset=utf-8',
  '.pdf': 'application/pdf',
}

function build() {
  const result = spawnSync(process.execPath, [path.join(ROOT, 'scripts', 'build.mjs')], {
    cwd: ROOT,
    stdio: 'inherit',
  })
  return result.status === 0
}

if (!build()) {
  console.error('[dev] 首次构建失败，请检查上方错误。')
}

const server = http.createServer((req, res) => {
  try {
    const requestUrl = new URL(req.url || '/', `http://${HOST}:${PORT}`)
    let pathname
    try {
      pathname = decodeURIComponent(requestUrl.pathname)
    } catch {
      res.writeHead(400, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Bad request')
      return
    }
    const relative = pathname.replace(/^\/+/, '')
    let target = path.resolve(DIST, relative)
    if (target !== DIST && !target.startsWith(DIST + path.sep)) {
      res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('Forbidden')
      return
    }
    if (pathname.endsWith('/')) target = path.join(target, 'index.html')
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) {
      if (!pathname.endsWith('/')) {
        res.writeHead(301, { Location: `${pathname}/${requestUrl.search}` })
        res.end()
        return
      }
      target = path.join(target, 'index.html')
    } else if (!pathname.endsWith('/') && !path.extname(target) && fs.existsSync(path.join(target, 'index.html'))) {
      res.writeHead(301, { Location: `${pathname}/${requestUrl.search}` })
      res.end()
      return
    }

    let status = 200
    if (!fs.existsSync(target) || fs.statSync(target).isDirectory()) {
      status = 404
      target = path.join(DIST, '404.html')
    }
    if (!fs.existsSync(target)) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' })
      res.end('404 Not Found')
      return
    }
    const ext = path.extname(target).toLowerCase()
    res.writeHead(status, {
      'Content-Type': MIME[ext] || 'application/octet-stream',
      'Cache-Control': 'no-store',
    })
    fs.createReadStream(target).pipe(res)
  } catch (error) {
    res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' })
    res.end(`Server error: ${error.message}`)
  }
})

server.listen(PORT, HOST, () => {
  console.log(`\n[dev] A67Wiki 预览：http://${HOST}:${PORT}/`)
  console.log('[dev] 监听 content / src / public 的改动并自动重新构建；刷新浏览器即可看到更新。\n')
})

let rebuildTimer = null
let rebuilding = false
let pending = false

function scheduleRebuild(label) {
  if (rebuildTimer) clearTimeout(rebuildTimer)
  rebuildTimer = setTimeout(() => {
    if (rebuilding) {
      pending = true
      return
    }
    rebuilding = true
    console.log(`\n[dev] 检测到改动（${label}），重新构建…`)
    const ok = build()
    rebuilding = false
    if (!ok) console.error('[dev] 构建失败，保留上一次成功的输出。')
    if (pending) {
      pending = false
      scheduleRebuild('排队的改动')
    }
  }, 200)
}

const watchers = []
for (const dir of ['content', 'src', 'public']) {
  const fullDir = path.join(ROOT, dir)
  if (!fs.existsSync(fullDir)) continue
  try {
    const watcher = fs.watch(fullDir, { recursive: true }, (_event, filename) => scheduleRebuild(filename ? `${dir}/${filename}` : dir))
    watcher.on('error', () => {})
    watchers.push(watcher)
  } catch {
    console.warn(`[dev] 无法监听 ${dir}/，可手动重启 npm run dev。`)
  }
}

function shutdown() {
  for (const watcher of watchers) watcher.close()
  server.close(() => process.exit(0))
  setTimeout(() => process.exit(0), 500)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)
