import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import sharp from 'sharp'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const PUBLIC = path.join(ROOT, 'public')
fs.mkdirSync(PUBLIC, { recursive: true })

const SERIF = "'Noto Serif SC','SimSun','Songti SC',serif"
const SANS = "'Microsoft YaHei','PingFang SC','Noto Sans SC',sans-serif"
const MONO = "Consolas,'Courier New',monospace"

function iconSvg(size = 512) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
    <rect width="512" height="512" rx="72" fill="#b33a2b"/>
    <rect x="44" y="44" width="424" height="424" rx="36" fill="none" stroke="#fdf8ee" stroke-width="10" opacity=".86"/>
    <text x="256" y="278" text-anchor="middle" font-family="${SERIF}" font-weight="900" font-size="250" fill="#fdf8ee">鳌</text>
    <text x="256" y="416" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="82" letter-spacing="12" fill="#fdf8ee">A67</text>
  </svg>`
}

function ogSvg() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#f6f1e6"/>
        <stop offset="1" stop-color="#ece4d3"/>
      </linearGradient>
      <linearGradient id="arch" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#275c55"/>
        <stop offset=".55" stop-color="#173c38"/>
        <stop offset="1" stop-color="#0d2724"/>
      </linearGradient>
      <radialGradient id="spot" cx="50%" cy="16%" r="72%">
        <stop offset="0" stop-color="#f4d79f" stop-opacity=".45"/>
        <stop offset=".55" stop-color="#f4d79f" stop-opacity=".08"/>
        <stop offset="1" stop-color="#f4d79f" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="ped" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#f0e5cd"/>
        <stop offset="1" stop-color="#c9b590"/>
      </linearGradient>
      <pattern id="grid" width="46" height="46" patternUnits="userSpaceOnUse">
        <path d="M46 0H0V46" fill="none" stroke="#d8cebb" stroke-width="1" opacity=".55"/>
      </pattern>
    </defs>
    <rect width="1200" height="630" fill="url(#bg)"/>
    <rect width="780" height="630" fill="url(#grid)" opacity=".65"/>
    <circle cx="1080" cy="70" r="240" fill="#b33a2b" opacity=".07"/>

    <!-- brand -->
    <rect x="76" y="68" width="68" height="68" rx="7" fill="#b33a2b"/>
    <rect x="82" y="74" width="56" height="56" rx="4" fill="none" stroke="#fdf8ee" stroke-width="2" opacity=".85"/>
    <text x="110" y="110" text-anchor="middle" font-family="${SERIF}" font-weight="900" font-size="38" fill="#fdf8ee">鳌</text>
    <text x="110" y="126" text-anchor="middle" font-family="${MONO}" font-weight="700" font-size="11" letter-spacing="2" fill="#fdf8ee">A67</text>
    <text x="166" y="98" font-family="${SANS}" font-weight="700" font-size="22" letter-spacing="3" fill="#8d2a1e">浙鳌中学 2029 届 · A6 / A7 班</text>
    <text x="166" y="128" font-family="${MONO}" font-weight="600" font-size="15" letter-spacing="3" fill="#726b5e">CLASS MEMORY ARCHIVE · EST. 2026.12.25</text>

    <!-- title -->
    <text x="76" y="268" font-family="${SERIF}" font-weight="900" font-size="94" letter-spacing="-2" fill="#142220">把四年，存进</text>
    <text x="76" y="378" font-family="${SERIF}" font-weight="900" font-size="94" letter-spacing="-2" fill="#142220">一座<tspan fill="#b33a2b">小博物馆</tspan>。</text>
    <rect x="78" y="400" width="560" height="8" rx="4" fill="#b33a2b" opacity=".22"/>

    <!-- subtitle -->
    <text x="78" y="462" font-family="${SANS}" font-size="25" fill="#46534f">记录一起经历过的重大活动，也为一件件旧物写下文物手记。</text>
    <text x="78" y="502" font-family="${SANS}" font-size="22" fill="#726b5e">2026.09 入学　—　2029.06 毕业　—　2026.12.25 开馆</text>

    <!-- footer -->
    <path d="M78 540H680" stroke="#b6a88e" stroke-width="1"/>
    <text x="78" y="582" font-family="${MONO}" font-weight="700" font-size="22" letter-spacing="1" fill="#8d2a1e">a67.totoqwq.eu.org</text>
    <text x="680" y="582" text-anchor="end" font-family="${SANS}" font-size="20" fill="#726b5e">非官方班级记忆档案 · GitHub Pages</text>

    <!-- arch illustration -->
    <g transform="translate(830 56)">
      <path d="M22 500V186A154 154 0 0 1 330 186V500Z" fill="url(#arch)"/>
      <path d="M22 500V186A154 154 0 0 1 330 186V500Z" fill="url(#spot)"/>
      <path d="M22 500V186A154 154 0 0 1 330 186V500" fill="none" stroke="#d8bd8a" stroke-opacity=".65" stroke-width="2"/>
      <path d="M38 500V188A138 138 0 0 1 314 188V500" fill="none" stroke="#f7f1e4" stroke-opacity=".16" stroke-width="1.4"/>
      <rect x="118" y="150" width="116" height="190" rx="58" fill="#f7f1e4" fill-opacity=".04" stroke="#f7f1e4" stroke-opacity=".3" stroke-width="1.5" stroke-dasharray="3 6"/>
      <ellipse cx="176" cy="460" rx="98" ry="15" fill="#0b1f1d" fill-opacity=".55"/>
      <path d="M102 456H250L238 426H114Z" fill="url(#ped)"/>
      <rect x="130" y="382" width="92" height="44" fill="url(#ped)"/>
      <rect x="118" y="368" width="116" height="16" rx="2" fill="#f6eddc"/>
      <ellipse cx="176" cy="364" rx="46" ry="9" fill="#f4d79f" fill-opacity=".16"/>
      <path d="M176 330v22M166 341l10 11 10-11" fill="none" stroke="#d8bd8a" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
      <circle cx="70" cy="236" r="2.5" fill="#d8bd8a" opacity=".6"/>
      <circle cx="286" cy="200" r="2" fill="#f7f1e4" opacity=".55"/>
      <circle cx="300" cy="296" r="2.6" fill="#d8bd8a" opacity=".45"/>
      <circle cx="58" cy="336" r="2" fill="#f7f1e4" opacity=".4"/>
      <path d="M66 170l4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" fill="#d8bd8a" opacity=".6"/>
      <path d="M286 396l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#d8bd8a" opacity=".4"/>
      <rect x="138" y="470" width="76" height="20" rx="2" fill="#f7f1e4" fill-opacity=".1" stroke="#f7f1e4" stroke-opacity=".18"/>
      <path d="M150 480h52" stroke="#f7f1e4" stroke-opacity=".38" stroke-width="2" stroke-linecap="round"/>
      <!-- label card -->
      <g transform="translate(-40 398) rotate(-3)">
        <rect width="178" height="102" rx="4" fill="#fbf8f1" stroke="#b6a88e" stroke-width="1.6"/>
        <text x="16" y="26" font-family="${MONO}" font-weight="700" font-size="11" letter-spacing="1" fill="#8d2a1e">A67-000</text>
        <text x="16" y="56" font-family="${SERIF}" font-weight="900" font-size="27" fill="#142220">空展柜</text>
        <text x="16" y="80" font-family="${SANS}" font-size="13" fill="#726b5e">等待第一件藏品入馆</text>
        <circle cx="140" cy="30" r="24" fill="none" stroke="#b33a2b" stroke-width="2" opacity=".85"/>
        <text x="140" y="27" text-anchor="middle" font-family="${SERIF}" font-weight="900" font-size="11" fill="#b33a2b">开馆</text>
        <text x="140" y="41" text-anchor="middle" font-family="${SERIF}" font-weight="900" font-size="11" fill="#b33a2b">纪念</text>
      </g>
    </g>
  </svg>`
}

async function main() {
  const iconBuffer = Buffer.from(iconSvg(512))
  await sharp(iconBuffer).resize(192, 192).png().toFile(path.join(PUBLIC, 'icon-192.png'))
  await sharp(iconBuffer).resize(512, 512).png().toFile(path.join(PUBLIC, 'icon-512.png'))
  await sharp(iconBuffer).resize(180, 180).png().toFile(path.join(PUBLIC, 'apple-touch-icon.png'))
  await sharp(iconBuffer).resize(32, 32).png().toFile(path.join(PUBLIC, 'favicon-32.png'))
  await sharp(Buffer.from(ogSvg())).png().toFile(path.join(PUBLIC, 'og-cover.png'))
  console.log('[og] 已生成 public/og-cover.png、icon-512.png、icon-192.png、apple-touch-icon.png、favicon-32.png')
}

main().catch((error) => {
  console.error('[og] 生成失败：', error.message)
  process.exit(1)
})
