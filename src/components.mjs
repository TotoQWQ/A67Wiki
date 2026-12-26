import {
  site,
  nav,
  url,
  base,
  asset,
  absoluteUrl,
  editUrl,
  historyUrl,
  searchSuggestionChips,
  wanted,
  TERM_ORDER,
} from './config.mjs'
import { escapeHtml as esc } from './utils.mjs'
import { renderInline } from './markdown.mjs'

const ICONS = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.6-3.6"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5a8.5 8.5 0 1 0 10.7 10.7Z"/>',
  arrowRight: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  arrowUpRight: '<path d="M7 17 17 7M8 7h9v9"/>',
  edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z"/>',
  history: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/><path d="M12 7v5l3 2"/>',
  shuffle: '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="m4 4 5 5"/>',
  copy: '<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0 0 14.5 4h-9A1.5 1.5 0 0 0 4 5.5v9A1.5 1.5 0 0 0 5.5 16H8"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 20h16"/>',
  check: '<path d="m5 12 4.5 4.5L19 7"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.1 0l2-2A5 5 0 0 0 12 4l-1.2 1.2"/><path d="M14 11a5 5 0 0 0-7.1 0l-2 2A5 5 0 0 0 12 20l1.2-1.2"/>',
  book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5Z"/><path d="M4 19a2 2 0 0 1 2-2h14"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  issue: '<circle cx="12" cy="12" r="9"/><path d="M12 8v5"/><circle cx="12" cy="16.5" r=".7" fill="currentColor" stroke="none"/>',
  spark: '<path d="M12 3 13.8 9.2 20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8Z"/>',
  star: '<path d="m12 3 2.6 5.5 6 .8-4.4 4.2 1.1 6L12 16.6 6.7 19.5l1.1-6L3.4 9.3l6-.8Z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
  pin: '<path d="M12 21s7-5.3 7-11a7 7 0 1 0-14 0c0 5.7 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
  github:
    '<path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.56 0-.28-.01-1.02-.02-2-3.2.7-3.88-1.54-3.88-1.54-.52-1.33-1.28-1.68-1.28-1.68-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.23-1.28-5.23-5.7 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.18 1.18a11.1 11.1 0 0 1 5.8 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.43-2.69 5.41-5.25 5.69.41.35.78 1.05.78 2.12 0 1.53-.01 2.76-.01 3.14 0 .31.21.67.8.56A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z"/>',
  chevronDown: '<path d="m6 9 6 6 6-6"/>',
}

const FILLED_ICONS = new Set(['github', 'spark'])

export function icon(name, className = '', size = 18) {
  const path = ICONS[name]
  if (!path) return ''
  const filled = FILLED_ICONS.has(name)
  return `<svg class="icon ${className}" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" focusable="false" ${
    filled
      ? 'fill="currentColor" stroke="none"'
      : 'fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"'
  }>${path}</svg>`
}

export function brandSeal(className = '') {
  return `<span class="brand-seal ${className}" aria-hidden="true"><span class="brand-seal-inner"><span class="brand-seal-char">鳌</span><span class="brand-seal-num">A67</span></span></span>`
}

export function statusBadge(status, tone = 'draft', extraClass = '') {
  return `<span class="badge badge-${esc(tone)} ${extraClass}">${esc(status)}</span>`
}

export function tagsHtml(tags = [], limit = 4) {
  const shown = tags.slice(0, limit)
  if (!shown.length) return ''
  return `<div class="tag-row">${shown.map((tag) => `<span class="tag">${esc(tag)}</span>`).join('')}</div>`
}

export function typeLabel(type) {
  return { event: '重大活动', artifact: '文物手记', class: '班级档案', page: '本站' }[type] || '条目'
}

export function topbar() {
  return `<div class="topbar">
  <div class="wrap topbar-inner">
    <span class="topbar-note"><span class="topbar-dot" aria-hidden="true"></span>浙鳌中学 2029 届 · A6 / A7 班 · 非官方班级记忆档案</span>
    <span class="topbar-links">
      <a href="${url('/changes/')}">最近更改</a>
      <a href="${url('/index/')}">全部条目</a>
      <a href="${site.repoUrl}" target="_blank" rel="noopener noreferrer">${icon('github', '', 14)}<span>GitHub</span></a>
    </span>
  </div>
</div>`
}

export function masthead(activeNav = '') {
  const links = nav
    .map((item) => {
      const active = item.key === activeNav
      const cls = ['nav-link', item.cta ? 'nav-cta' : '', active ? 'is-active' : ''].filter(Boolean).join(' ')
      return `<a class="${cls}" href="${url(item.href)}"${active ? ' aria-current="page"' : ''}>${esc(item.label)}</a>`
    })
    .join('')

  return `<header class="site-header">
  <div class="wrap masthead">
    <a class="brand" href="${url('/')}" aria-label="${esc(site.name)} 首页">
      ${brandSeal()}
      <span class="brand-text">
        <span class="brand-title">${esc(site.name)}</span>
        <span class="brand-sub">浙鳌中学 2029 届 · A6 / A7 班级记忆档案</span>
      </span>
    </a>
    <button class="search-trigger" type="button" data-search-open aria-label="搜索全站条目">
      ${icon('search', 'search-trigger-icon', 17)}
      <span class="search-trigger-label">搜索条目、文物、活动…</span>
      <kbd class="search-kbd">Ctrl K</kbd>
    </button>
    <div class="header-tools">
      <a class="icon-btn js-only" href="#" data-random-entry aria-label="随机打开一个条目" title="随机条目">${icon('shuffle')}</a>
      <button class="icon-btn theme-toggle" type="button" data-theme-toggle aria-label="切换浅色 / 深色主题" title="切换主题">
        <span class="theme-icon theme-icon-sun">${icon('sun')}</span>
        <span class="theme-icon theme-icon-moon">${icon('moon')}</span>
      </button>
    </div>
  </div>
</header>
<div class="site-nav-wrap">
  <nav class="wrap site-nav" aria-label="主导航">
    <div class="nav-links">${links}</div>
    <div class="nav-meta">
      <a href="${url('/changes/')}">${icon('clock', '', 15)}<span>最近更改</span></a>
      <a href="${url('/index/')}">${icon('book', '', 15)}<span>条目索引</span></a>
    </div>
  </nav>
</div>`
}

export function footer() {
  const link = (href, label, external = false) =>
    `<a href="${href}"${external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(label)}</a>`
  return `<footer class="site-footer">
  <span class="footer-watermark" aria-hidden="true">A6·A7</span>
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <a class="footer-brand-row" href="${url('/')}">${brandSeal('brand-seal-footer')}<span><strong>${esc(site.name)}</strong><small>浙鳌中学 2029 届 · 班级记忆档案</small></span></a>
        <p>${esc(site.tagline)}这里收藏 A6、A7 两班一起经历过的大事，也为那些舍不得扔的旧物建档立传。</p>
        <p class="footer-mail">投稿邮箱：<a href="${site.mailto}">${esc(site.email)}</a></p>
        <p class="footer-note">本站为同学自发编写的非官方档案，不代表浙鳌中学或任何班级的官方立场。</p>
      </div>
      <div class="footer-col">
        <h3>馆藏导览</h3>
        <ul>
          <li>${link(url('/events/'), '重大活动')}</li>
          <li>${link(url('/artifacts/'), '文物手记')}</li>
          <li>${link(url('/papers/'), '论文特藏')}</li>
          <li>${link(url('/gallery/'), '图片特藏')}</li>
          <li>${link(url('/timeline/'), '四年编年史')}</li>
          <li>${link(url('/classes/'), '班级档案')}</li>
          <li>${link(url('/teachers/'), '教师与教练')}</li>
          <li>${link(url('/index/'), '全部条目')}</li>
        </ul>
      </div>
      <div class="footer-col">
        <h3>参与共建</h3>
        <ul>
          <li>${link(site.mailto, '邮件投稿')}</li>
          <li>${link(url('/contribute/'), '参与编写')}</li>
          <li>${link(url('/contribute/#wanted'), '待撰条目')}</li>
          <li>${link(url('/changes/'), '最近更改')}</li>
          <li>${link(site.issuesUrl, 'GitHub Issues', true)}</li>
        </ul>
      </div>
      <div class="footer-col">
        <h3>关于本馆</h3>
        <ul>
          <li>${link(url('/preface/'), '创刊词')}</li>
          <li>${link(url('/about/'), '关于本维基')}</li>
          <li>${link(url('/about/#隐私与边界'), '隐私与边界')}</li>
          <li>${link(url('/about/#版权与许可'), '版权与许可')}</li>
          <li>${link(site.repoUrl, 'GitHub 仓库', true)}</li>
        </ul>
      </div>
    </div>
    <div class="footer-bottom">
      <span>© 2026 ${esc(site.author)} · 文字以 ${esc(site.license)} 共享</span>
      <span>${esc(site.domain)} · 纯静态 · 无追踪</span>
    </div>
  </div>
</footer>`
}

export function searchModal() {
  const chips = searchSuggestionChips
    .map((query) => `<button type="button" class="search-chip" data-search-query="${esc(query)}">${esc(query)}</button>`)
    .join('')
  return `<div class="search-modal" id="search-modal" hidden>
  <div class="search-backdrop" data-search-close></div>
  <div class="search-panel" role="dialog" aria-modal="true" aria-labelledby="search-dialog-title">
    <h2 class="sr-only" id="search-dialog-title">搜索全站</h2>
    <div class="search-bar">
      ${icon('search', 'search-bar-icon', 20)}
      <input id="search-input" type="search" placeholder="搜索条目、文物、活动…" autocomplete="off" spellcheck="false" aria-label="搜索关键词" aria-controls="search-results">
      <button class="search-close" type="button" data-search-close aria-label="关闭搜索">Esc</button>
    </div>
    <div class="search-hints">
      <span class="search-hints-label">试试看</span>
      ${chips}
    </div>
    <p class="search-meta" id="search-meta" aria-live="polite"></p>
    <ul class="search-results" id="search-results" role="list"></ul>
    <div class="search-empty" id="search-empty" hidden>
      <p class="search-empty-title">馆里暂时没有找到这一件。</p>
      <p>换个关键词试试，或者去<a href="${url('/contribute/')}">为它建一个条目</a>。</p>
    </div>
    <div class="search-foot">
      <span><kbd>↑</kbd><kbd>↓</kbd> 选择</span>
      <span><kbd>Enter</kbd> 打开</span>
      <span><kbd>Esc</kbd> 关闭</span>
      <span class="search-foot-note">在任意页面按 <kbd>/</kbd> 或 <kbd>Ctrl K</kbd> 搜索</span>
    </div>
  </div>
</div>`
}

export function layout({
  title = null,
  description = '',
  canonicalPath = '/',
  activeNav = '',
  bodyClass = '',
  content = '',
  noindex = false,
  structuredData = null,
}) {
  const docTitle = title ? `${title} · ${site.name}` : `${site.name} · ${site.fullName}`
  const desc = description || site.description
  const canonical = absoluteUrl(canonicalPath)
  const ogImage = absoluteUrl('/og-cover.png')
  const dataEntries = (layout._entries || []).map((entry) => ({
    title: entry.title,
    href: entry.href,
    category: typeLabel(entry.type),
  }))
  const siteData = JSON.stringify({
    base,
    searchIndex: url('/search-index.json'),
    randomEntries: dataEntries,
    email: site.email,
    issuesUrl: site.issuesUrl,
    repoUrl: site.repoUrl,
  }).replace(/</g, '\\u003c')

  const jsonLd = structuredData
    ? `<script type="application/ld+json">${JSON.stringify(structuredData).replace(/</g, '\\u003c')}</script>`
    : ''

  return `<!DOCTYPE html>
<html lang="${site.locale}" data-base="${esc(base)}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${esc(docTitle)}</title>
  <meta name="description" content="${esc(desc)}">
  ${noindex ? '<meta name="robots" content="noindex">' : `<link rel="canonical" href="${esc(canonical)}">`}
  <meta name="theme-color" content="#f4efe4" id="theme-color-meta">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${esc(site.name)}">
  <meta property="og:locale" content="zh_CN">
  <meta property="og:title" content="${esc(docTitle)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:url" content="${esc(canonical)}">
  <meta property="og:image" content="${esc(ogImage)}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${esc(docTitle)}">
  <meta name="twitter:description" content="${esc(desc)}">
  <meta name="twitter:image" content="${esc(ogImage)}">
  <link rel="icon" href="${url('/favicon.svg')}" type="image/svg+xml">
  <link rel="icon" href="${url('/favicon-32.png')}" sizes="32x32" type="image/png">
  <link rel="apple-touch-icon" href="${url('/apple-touch-icon.png')}">
  <link rel="manifest" href="${url('/site.webmanifest')}">
  <link rel="stylesheet" href="${asset('fonts/fonts.css')}">
  <link rel="stylesheet" href="${asset('main.css')}">
  <script>
    (function () {
      var d = document.documentElement;
      d.classList.add('js');
      try {
        var saved = localStorage.getItem('a67-theme');
        var theme = saved || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
        d.dataset.theme = theme;
      } catch (e) {
        d.dataset.theme = 'light';
      }
    })();
  </script>
  ${jsonLd}
</head>
<body class="${esc(bodyClass)}">
  <a class="skip-link" href="#main">跳到正文</a>
  ${topbar()}
  ${masthead(activeNav)}
  <main id="main" tabindex="-1">
    ${content}
  </main>
  ${footer()}
  ${searchModal()}
  <script type="application/json" id="site-data">${siteData}</script>
  <script type="module" src="${asset('main.js')}"></script>
</body>
</html>
`
}

export function setLayoutEntries(entries) {
  layout._entries = entries
}

export function breadcrumbs(items = [], currentLabel = '') {
  const parts = items.map((item) => {
    if (item.href) return `<li><a href="${item.href}">${esc(item.label)}</a></li>`
    return `<li><span>${esc(item.label)}</span></li>`
  })
  if (currentLabel) parts.push(`<li><span aria-current="page">${esc(currentLabel)}</span></li>`)
  return `<nav class="breadcrumb" aria-label="面包屑"><ol>${parts.join('<li class="crumb-sep" aria-hidden="true">/</li>')}</ol></nav>`
}

export function sectionHead({ no = '', kicker = '', title = '', desc = '', actionHref = '', actionLabel = '查看全部', dark = false }) {
  return `<div class="section-head${dark ? ' section-head-dark' : ''}">
    <div class="section-head-main">
      ${no ? `<span class="section-no" aria-hidden="true">${esc(no)}</span>` : ''}
      <div>
        ${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ''}
        <h2 class="section-title">${esc(title)}</h2>
        ${desc ? `<p class="section-desc">${esc(desc)}</p>` : ''}
      </div>
    </div>
    ${actionHref ? `<a class="section-link" href="${actionHref}">${esc(actionLabel)} ${icon('arrowRight', '', 16)}</a>` : ''}
  </div>`
}

export function eventCard(entry, index = 0) {
  return `<a class="event-card" href="${entry.href}">
    <div class="event-card-eyebrow">
      <span class="event-date">${esc(entry.dateLabel)}</span>
      <span class="event-term">${esc(entry.term)}</span>
      <span class="event-no">E-${String(index + 1).padStart(2, '0')}</span>
    </div>
    <h3 class="event-card-title">${esc(entry.title)}</h3>
    <p class="event-card-summary">${esc(entry.summary)}</p>
    <div class="event-card-foot">
      ${tagsHtml(entry.tags, 2)}
      <span class="card-arrow">${icon('arrowRight', '', 17)}</span>
    </div>
  </a>`
}

export function ledgerRow(entry, index = 0) {
  const term = entry.type === 'event' ? entry.term : typeLabel(entry.type)
  return `<a class="ledger-row" href="${entry.href}">
    <div class="ledger-date">
      <span class="ledger-date-main">${esc(entry.type === 'event' ? entry.dateLabel : entry.updatedLabel)}</span>
      <span class="ledger-term">${esc(term)}</span>
    </div>
    <div class="ledger-main">
      <div class="ledger-top">
        <span class="ledger-no">${entry.catalog || `E-${String(index + 1).padStart(2, '0')}`}</span>
        ${statusBadge(entry.status, entry.statusTone)}
        ${tagsHtml(entry.tags, 3)}
      </div>
      <h3 class="ledger-title">${esc(entry.title)}</h3>
      <p class="ledger-summary">${esc(entry.summary)}</p>
    </div>
    <span class="ledger-arrow">${icon('arrowRight', '', 20)}</span>
  </a>`
}

export function artifactCard(entry, { mode = 'catalog' } = {}) {
  return `<a class="artifact-card artifact-card-${mode}" href="${entry.href}">
    <div class="artifact-top">
      <span class="artifact-catalog">${esc(entry.catalog || 'A67-???')}</span>
      ${statusBadge(entry.status, entry.statusTone)}
    </div>
    <h3 class="artifact-title">${esc(entry.title)}</h3>
    ${entry.subtitle ? `<p class="artifact-subtitle">${esc(entry.subtitle)}</p>` : ''}
    <p class="artifact-summary">${esc(entry.summary)}</p>
    <div class="artifact-foot">
      <span class="artifact-foot-meta">${esc(entry.era || entry.updatedLabel)}</span>
      <span class="artifact-read">阅读手记 ${icon('arrowRight', '', 16)}</span>
    </div>
  </a>`
}

export function wantedCard(item, { filterable = false, index = 0 } = {}) {
  const claim = `${url('/contribute/')}?type=${item.type}&title=${encodeURIComponent(item.title)}&wanted=${encodeURIComponent(item.id)}#draft`
  const isArtifact = item.type === 'artifact'
  return `<article class="wanted-card${isArtifact ? ' wanted-card-artifact' : ''}" id="wanted-${esc(item.id)}"${
    filterable ? ` data-filter-item data-filter-value="wanted"` : ''
  }>
    <div class="wanted-top">
      <span class="wanted-type">${isArtifact ? '文物待认领' : '活动待撰写'}</span>
      <span class="wanted-no">${isArtifact ? `待认领 ${String(index + 1).padStart(2, '0')}` : `W-${String(index + 1).padStart(2, '0')}`}</span>
    </div>
    <h3 class="wanted-title">${esc(item.title)}</h3>
    <p class="wanted-prompt">${esc(item.prompt)}</p>
    <div class="wanted-foot">
      <a class="wanted-claim" href="${claim}">认领这一条 ${icon('arrowRight', '', 16)}</a>
      ${item.term && item.term !== '待考' ? `<span class="wanted-term">${esc(item.term)}</span>` : ''}
    </div>
  </article>`
}

export function wantedBlock({ type = 'all', id = 'wanted', heading = '待撰条目', intro = '', filterable = false, asFilterItems = false } = {}) {
  const items = wanted.filter((item) => type === 'all' || item.type === type)
  if (!items.length) return ''
  const cards = items
    .map((item, index) => wantedCard(item, { filterable: filterable && asFilterItems, index }))
    .join('')
  return `<section class="wanted-block" id="${esc(id)}">
    <div class="wanted-block-head">
      <div>
        <p class="kicker">开放认领</p>
        <h2 class="wanted-block-title">${esc(heading)}</h2>
        ${intro ? `<p class="wanted-block-intro">${esc(intro)}</p>` : ''}
      </div>
      <span class="wanted-count">共 ${items.length} 条待写</span>
    </div>
    <div class="wanted-grid">${cards}</div>
  </section>`
}

export function classCard(entry) {
  const code = entry.className || entry.title.replace(/\s*班$/, '')
  const tone = entry.slug === 'a6' ? 'seal' : 'pine'
  return `<a class="class-card class-card-${tone}" href="${entry.href}">
    <div class="class-monogram">
      <span class="class-monogram-top">${esc(entry.cohort || site.cohort)}</span>
      <span class="class-monogram-code">${esc(code)}</span>
      <span class="class-monogram-bottom">浙鳌 · 班级档案</span>
    </div>
    <div class="class-body">
      <div class="class-card-top">
        ${statusBadge(entry.status, entry.statusTone)}
        <span class="class-card-label">${esc(entry.cohort || site.cohort)}</span>
      </div>
      <h3 class="class-card-title">${esc(entry.title)}</h3>
      <p class="class-card-summary">${esc(entry.summary)}</p>
      <dl class="class-card-facts">
        <div><dt>班主任</dt><dd>${esc(entry.headTeacher || '待考')}</dd></div>
        <div><dt>班训</dt><dd>${esc(entry.motto || '待考')}</dd></div>
        <div><dt>入学</dt><dd>${esc(entry.enrolled || '2026 年 9 月')}</dd></div>
      </dl>
      <span class="text-link">查看班级档案 ${icon('arrowRight', '', 16)}</span>
    </div>
  </a>`
}

function infoValue(value) {
  if (value === undefined || value === null || value === '') return '待考'
  return renderInline(String(value))
}

export function infoboxData(entry) {
  const rows = []
  let label = '条目信息'
  let seal = '志'

  if (entry.type === 'artifact') {
    label = '馆藏档案'
    seal = '藏'
    rows.push(
      ['馆藏编号', entry.catalog],
      ['年代', entry.era],
      ['发现 / 出土', entry.foundAt],
      ['材质', entry.material],
      ['现藏', entry.collection],
      ['状态', statusBadge(entry.status, entry.statusTone), true],
      ['建档日期', entry.dateLabel || entry.updatedLabel],
    )
  } else if (entry.type === 'event') {
    label = '活动档案'
    seal = '志'
    rows.push(
      ['时间', entry.dateLabel || entry.date],
      ['学期', entry.term],
      ['地点', entry.venue],
      ['主办', entry.organizer],
      ['参与', entry.participants],
      ['条目状态', statusBadge(entry.status, entry.statusTone), true],
    )
  } else if (entry.type === 'class') {
    label = '班级档案'
    seal = entry.className || '班'
    rows.push(
      ['班号', entry.className || entry.title],
      ['届别', entry.cohort],
      ['入学', entry.enrolled],
      ['毕业', entry.graduated],
      ['班主任', entry.headTeacher || '待考'],
      ['班训', entry.motto || '待考'],
      ['班歌', entry.classSong || '待考'],
      ['条目状态', statusBadge(entry.status, entry.statusTone), true],
    )
  } else {
    label = '本页信息'
    seal = '卷'
    rows.push(
      ['栏目', entry.kicker || '本站'],
      ['最后修订', entry.updatedLabel],
      ['作者', entry.author],
      ['阅读', `约 ${entry.minutes} 分钟`],
    )
  }

  for (const extra of entry.infobox || []) {
    rows.push([extra.label, extra.value])
  }
  return { label, seal, rows }
}

export function infobox(entry) {
  const { label, seal, rows } = infoboxData(entry)
  const body = rows
    .filter(([key]) => key)
    .map(([key, value, isHtml]) => {
      const rendered = isHtml ? value : infoValue(value)
      return `<div class="infobox-row"><dt>${esc(key)}</dt><dd>${rendered}</dd></div>`
    })
    .join('')
  const extraNote =
    entry.type === 'artifact'
      ? '实物状态以正文「征集说明」为准；欢迎补充照片与下落线索。'
      : entry.type === 'event'
        ? '本条目为开馆原创初稿，具体日期、地点与细节待亲历者校准。'
        : entry.type === 'class'
          ? '档案中的“待考”不是终点，而是留给亲历者的位置。'
          : ''
  return `<aside class="infobox" aria-label="${esc(label)}">
    <div class="infobox-head">
      <div class="infobox-head-text">
        <p class="infobox-head-label">${esc(label)}</p>
        <p class="infobox-head-title">${esc(entry.title)}</p>
      </div>
      <span class="infobox-seal${seal.length > 1 ? ' seal-wide' : ''}" aria-hidden="true">${esc(seal)}</span>
    </div>
    <dl class="infobox-body">${body}</dl>
    ${extraNote ? `<p class="infobox-note">${esc(extraNote)}</p>` : ''}
  </aside>`
}

export function tocBlock(toc = []) {
  if (!toc || toc.length < 2) return ''
  const list = toc
    .map(
      (item) =>
        `<li class="toc-item toc-level-${item.level}"><a class="toc-link level-${item.level}" href="#${encodeURIComponent(item.id)}" data-toc-target="${esc(item.id)}">${esc(item.title)}</a></li>`,
    )
    .join('')
  return `<nav class="toc toc-desktop" aria-label="本页目录">
    <p class="toc-title">本页目录</p>
    <ol class="toc-list">${list}</ol>
  </nav>
  <details class="toc toc-mobile">
    <summary><span>本页目录</span><span class="toc-count">${toc.length} 节</span></summary>
    <ol class="toc-list">${list}</ol>
  </details>`
}

export function articleTabs(entry) {
  const file = entry.filePath
  return `<div class="page-tabs">
    <div class="tabs-nav" role="tablist" aria-label="条目工具">
      <span class="tab is-active" role="tab" aria-selected="true">${icon('book', '', 16)}条目</span>
      <a class="tab" href="${editUrl(file)}" target="_blank" rel="noopener noreferrer">${icon('edit', '', 16)}编辑</a>
      <a class="tab" href="${historyUrl(file)}" target="_blank" rel="noopener noreferrer">${icon('history', '', 16)}历史</a>
    </div>
    <div class="tabs-meta">
      <span class="tabs-meta-item">${icon('clock', '', 14)} 最后修订 ${esc(entry.updatedLabel)}</span>
      <a class="tabs-edit-btn" href="${editUrl(file)}" target="_blank" rel="noopener noreferrer">${icon('edit', '', 15)} 修订此页</a>
    </div>
  </div>`
}

export function editorBanner(entry) {
  if (entry.type === 'page') return ''
  if (entry.editorNote) {
    const tone = entry.type === 'artifact' ? 'archive' : 'draft'
    return `<div class="editor-banner editor-banner-${tone}">${icon('issue', '', 17)}<p><strong>${entry.type === 'artifact' ? '馆藏说明' : '编者说明'}：</strong>${esc(entry.editorNote)}</p></div>`
  }
  if (entry.type === 'event') {
    return `<div class="editor-banner editor-banner-draft">${icon('issue', '', 17)}<p><strong>待校对：</strong>本文根据同学投稿整理，日期、地点与细节尚未经第二位亲历者核对。发现不对的地方，欢迎直接点击「编辑」修订。</p></div>`
  }
  if (entry.type === 'artifact') {
    return `<div class="editor-banner editor-banner-archive">${icon('issue', '', 17)}<p><strong>馆藏说明：</strong>本文由同学投稿整理，对应的实物与照片仍在征集中。若你持有相关照片、实物或更准确的细节，欢迎补充进来。</p></div>`
  }
  return ''
}

export function emptyCase({ mark = 'A67 · 虚位以待', kicker = '', title, text = '', actions = [] }) {
  const buttons = actions
    .map((action) => {
      const style = action.style || 'ghost'
      const cls = style === 'primary' ? 'btn btn-primary' : style === 'text' ? 'text-link' : 'btn btn-ghost'
      const arrow = style === 'primary' ? icon('arrowRight', '', 17) : style === 'text' ? icon('arrowRight', '', 15) : ''
      return `<a class="${cls}" href="${esc(action.href)}">${esc(action.label)}${arrow ? ` ${arrow}` : ''}</a>`
    })
    .join('')
  return `<div class="empty-case">
    <span class="empty-case-mark" aria-hidden="true"><span class="empty-case-arch"></span><span class="empty-case-no">${esc(mark)}</span></span>
    <div class="empty-case-copy">
      ${kicker ? `<p class="kicker">${esc(kicker)}</p>` : ''}
      <h3 class="empty-case-title">${esc(title)}</h3>
      ${text ? `<p class="empty-case-text">${esc(text)}</p>` : ''}
      ${buttons ? `<div class="empty-case-actions">${buttons}</div>` : ''}
    </div>
  </div>`
}

export function relatedBlock(entry, allEntries = []) {
  const ordered = []
  const seen = new Set([entry.slug])
  for (const slug of entry.related || []) {
    const found = allEntries.find((item) => item.slug === slug)
    if (found && !seen.has(found.slug)) {
      ordered.push(found)
      seen.add(found.slug)
    }
  }
  for (const item of allEntries) {
    if (ordered.length >= 4) break
    if (seen.has(item.slug)) continue
    if (item.type === entry.type) {
      ordered.push(item)
      seen.add(item.slug)
    }
  }
  if (!ordered.length) return ''
  const cards = ordered
    .slice(0, 4)
    .map(
      (item) => `<a class="related-card" href="${item.href}">
        <span class="related-meta">${esc(item.catalog || typeLabel(item.type))}</span>
        <span class="related-title">${esc(item.title)}</span>
        <span class="related-summary">${esc(item.summary)}</span>
        <span class="related-arrow">${icon('arrowRight', '', 16)}</span>
      </a>`,
    )
    .join('')
  return `<section class="related-block" aria-labelledby="related-title">
    <div class="related-head">
      <h2 id="related-title">延伸阅读</h2>
      <span>同一条时间线上的其它条目</span>
    </div>
    <div class="related-grid">${cards}</div>
  </section>`
}

export function sourcesBlock(entry) {
  const sources = entry.sources || []
  if (!sources.length) return ''
  const items = sources
    .map((source) => {
      const title = source.url
        ? `<a href="${esc(source.url)}" target="_blank" rel="noopener noreferrer" class="external-link">${esc(source.title)}</a>`
        : esc(source.title)
      const meta = [source.publisher, source.date].filter(Boolean).map(esc).join(' · ')
      return `<li>${title}${meta ? `<span class="source-meta">${meta}</span>` : ''}</li>`
    })
    .join('')
  return `<section class="sources-block" aria-labelledby="sources-title">
    <h2 id="sources-title">参考与来源</h2>
    <ol>${items}</ol>
  </section>`
}

export function articleFooter(entry, allEntries = []) {
  const tags = entry.tags.length
    ? `<div class="article-tags"><span class="article-tags-label">标签</span>${tagsHtml(entry.tags, 12)}</div>`
    : ''
  return `<footer class="article-foot">
    ${tags}
    ${sourcesBlock(entry)}
    ${relatedBlock(entry, allEntries)}
    <div class="article-edit-cta">
      <div>
        <p class="kicker">本页仍可修订</p>
        <h2>“待考”的地方，也许正好是你记得的。</h2>
        <p>发现日期不对、细节有误，或者想补一段自己的记忆？不需要会写代码，点开编辑就能提交修改建议。</p>
      </div>
      <div class="article-edit-actions">
        <a class="btn btn-primary" href="${editUrl(entry.filePath)}" target="_blank" rel="noopener noreferrer">${icon('edit', '', 17)} 编辑此页</a>
        <a class="btn btn-ghost" href="${url('/contribute/')}">${icon('book', '', 17)} 投稿指南</a>
      </div>
    </div>
  </footer>`
}

export function draftBuilder() {
  const termOptions = TERM_ORDER.map((term) => `<option value="${term}">${term}</option>`).join('')
  return `<section class="draft-widget" id="draft" aria-labelledby="draft-title">
    <div class="draft-head">
      <p class="kicker">在线草稿</p>
      <h2 id="draft-title">写一条，带走一份 Markdown</h2>
      <p>表单完全在你的浏览器里运行，不会上传任何内容。填完后复制或下载生成的 Markdown，再交给维基。</p>
    </div>
    <div class="draft-body">
      <div class="draft-tabs" role="tablist" aria-label="选择条目类型">
        <button type="button" class="draft-tab is-active" role="tab" aria-selected="true" data-draft-type="artifact">文物手记</button>
        <button type="button" class="draft-tab" role="tab" aria-selected="false" data-draft-type="event">重大活动</button>
      </div>
      <form id="draft-form" class="draft-form" novalidate>
        <div class="field field-full">
          <label for="draft-title-input">标题 <span class="req">*</span></label>
          <input id="draft-title-input" name="title" type="text" required placeholder="例如：一张贴满贴纸的饭卡">
        </div>
        <div class="field field-full">
          <label for="draft-summary">一句话摘要</label>
          <input id="draft-summary" name="summary" type="text" placeholder="用一句话说清这是什么、为什么值得记">
        </div>
        <div class="draft-fields-artifact" data-draft-fields="artifact">
          <div class="field">
            <label for="draft-catalog">馆藏编号</label>
            <input id="draft-catalog" name="catalog" type="text" placeholder="可留空，由维护者编号">
          </div>
          <div class="field">
            <label for="draft-era">年代</label>
            <input id="draft-era" name="era" type="text" placeholder="例如：2027 年 · 高一">
          </div>
          <div class="field">
            <label for="draft-found">发现 / 出土位置</label>
            <input id="draft-found" name="foundAt" type="text" placeholder="例如：教室讲台凹槽">
          </div>
          <div class="field">
            <label for="draft-material">材质</label>
            <input id="draft-material" name="material" type="text" placeholder="例如：横线纸、蓝色圆珠笔">
          </div>
          <div class="field">
            <label for="draft-collection">现藏</label>
            <input id="draft-collection" name="collection" type="text" placeholder="例如：某只文具盒夹层（待认领）">
          </div>
          <div class="field">
            <label for="draft-artifact-status">状态</label>
            <select id="draft-artifact-status" name="artifactStatus">
              <option value="馆藏手记">馆藏手记（已成文）</option>
              <option value="征集线索">征集线索（寻找实物）</option>
            </select>
          </div>
        </div>
        <div class="draft-fields-event" data-draft-fields="event" hidden>
          <div class="field">
            <label for="draft-date">时间</label>
            <input id="draft-date" name="dateLabel" type="text" placeholder="例如：2026.10（可只写到月份）">
          </div>
          <div class="field">
            <label for="draft-term">学期</label>
            <select id="draft-term" name="term">${termOptions}</select>
          </div>
          <div class="field">
            <label for="draft-venue">地点</label>
            <input id="draft-venue" name="venue" type="text" placeholder="例如：学校操场">
          </div>
          <div class="field">
            <label for="draft-organizer">主办 / 组织</label>
            <input id="draft-organizer" name="organizer" type="text" placeholder="例如：学校 / 高三年级组">
          </div>
          <div class="field field-full">
            <label for="draft-participants">参与人员</label>
            <input id="draft-participants" name="participants" type="text" placeholder="例如：2029 届高三全体师生">
          </div>
        </div>
        <div class="field field-full">
          <label for="draft-body-input">正文（支持 Markdown）</label>
          <textarea id="draft-body-input" name="body" placeholder="写手记或活动经过。可以用 ## 小标题、> 引用、- 列表。记不清的地方就写“待考”，不用硬编。"></textarea>
          <span class="field-hint">建议 300–1200 字，至少留一个只有亲历者才写得出的细节。</span>
        </div>
        <div class="field">
          <label for="draft-author">署名</label>
          <input id="draft-author" name="author" type="text" placeholder="真名 / 化名 / 匿名" value="佚名">
        </div>
        <div class="field">
          <label for="draft-tags">标签</label>
          <input id="draft-tags" name="tags" type="text" placeholder="用逗号分隔，如：饭卡, 食堂">
        </div>
        <div class="field field-full">
          <label for="draft-slug">文件名（英文或拼音，可选）</label>
          <input id="draft-slug" name="slug" type="text" placeholder="例如：class-badge；留空将自动使用日期文件名">
          <span class="field-hint">只用于在 GitHub 直接新建文件时命名条目，决定网址路径（如 /artifacts/class-badge/）。邮件投稿无需填写。</span>
        </div>
        <div class="draft-actions">
          <button type="submit" class="btn btn-primary">生成 Markdown ${icon('spark', '', 17)}</button>
          <span class="draft-status" id="draft-status" role="status"></span>
        </div>
      </form>
      <div class="draft-output-wrap" id="draft-output-wrap" hidden>
        <div class="draft-output-head">
          <span>生成的 Markdown</span>
          <span class="draft-filename" id="draft-filename"></span>
        </div>
        <pre class="draft-output" id="draft-output" tabindex="0"></pre>
        <div class="draft-output-actions">
          <button type="button" class="btn btn-dark btn-sm" id="draft-copy">${icon('copy', '', 16)} 复制 Markdown</button>
          <button type="button" class="btn btn-ghost btn-sm" id="draft-download">${icon('download', '', 16)} 下载 .md</button>
          <a class="btn btn-ghost btn-sm" id="draft-email" href="${site.mailto}">${icon('issue', '', 16)} 用邮件发送</a>
          <a class="btn btn-ghost btn-sm" id="draft-issue" href="#" target="_blank" rel="noopener noreferrer">${icon('github', '', 16)} 去 GitHub 投稿</a>
        </div>
        <p class="field-hint">发邮件时请把草稿粘贴进正文，并添加照片附件，注明署名与公开意愿。没有 GitHub 账号时，直接发到 <a href="${site.mailto}">${esc(site.email)}</a> 即可；若 Issue 打不开，完整草稿也已复制到剪贴板。</p>
      </div>
      <noscript>
        <p class="field-hint">草稿生成器需要启用 JavaScript。你也可以在 GitHub 上直接新建 Markdown 文件，或参考页面中的条目格式手动投稿。</p>
      </noscript>
    </div>
  </section>`
}
