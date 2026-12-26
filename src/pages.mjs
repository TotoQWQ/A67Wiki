import {
  site,
  url,
  editUrl,
  siteMilestones,
  wanted,
  GRADES,
} from './config.mjs'
import { CATEGORIES, contentStats, sortForChanges } from './content.mjs'
import {
  layout,
  setLayoutEntries,
  breadcrumbs,
  sectionHead,
  eventCard,
  ledgerRow,
  artifactCard,
  wantedCard,
  wantedBlock,
  classCard,
  infobox,
  tocBlock,
  articleTabs,
  editorBanner,
  articleFooter,
  draftBuilder,
  statusBadge,
  tagsHtml,
  icon,
  typeLabel,
  sourcesBlock,
  relatedBlock,
  emptyCase,
} from './components.mjs'
import { escapeHtml as esc } from './utils.mjs'

function filterBar(filters, { total = null, unit = '条' } = {}) {
  return `<div class="filter-bar" data-filter-bar role="group" aria-label="筛选条目">
    <span class="filter-label">${icon('book', '', 15)} 筛选</span>
    ${filters
      .map(
        (item, index) =>
          `<button type="button" class="filter-btn${index === 0 ? ' is-active' : ''}" data-filter="${esc(item.value)}" aria-pressed="${index === 0}">${esc(item.label)}</button>`,
      )
      .join('')}
    ${
      total === null
        ? ''
        : `<span class="filter-count" data-filter-count data-count-total="${total}" data-count-unit="${esc(unit)}">共 ${total} ${esc(unit)}</span>`
    }
  </div>`
}

function diverseChanges(entries, pages, limit = 6) {
  const sorted = sortForChanges([...entries, ...pages])
  const buckets = new Map()
  for (const type of ['event', 'artifact', 'class', 'page']) buckets.set(type, [])
  for (const item of sorted) {
    if (buckets.has(item.type)) buckets.get(item.type).push(item)
  }
  const order = ['event', 'artifact', 'class', 'page']
  const result = []
  let cursor = 0
  while (result.length < limit) {
    let added = false
    for (const type of order) {
      const bucket = buckets.get(type)
      if (bucket[cursor]) {
        result.push(bucket[cursor])
        added = true
        if (result.length >= limit) break
      }
    }
    if (!added) break
    cursor += 1
  }
  return result
}

function pickDiverseWanted(limit = 5) {
  const events = wanted.filter((item) => item.type === 'event')
  const artifacts = wanted.filter((item) => item.type === 'artifact')
  const result = []
  let cursor = 0
  while (result.length < limit) {
    let added = false
    if (events[cursor]) {
      result.push(events[cursor])
      added = true
      if (result.length >= limit) break
    }
    if (artifacts[cursor]) {
      result.push(artifacts[cursor])
      added = true
    }
    if (!added) break
    cursor += 1
  }
  return result
}

function wantedClaimLink(item) {
  return `${url('/contribute/')}?type=${item.type}&title=${encodeURIComponent(item.title)}&wanted=${encodeURIComponent(item.id)}#draft`
}

function heroVisual() {
  return `<div class="hero-visual" aria-label="第 000 号展品：一只空展柜，等待第一件藏品">
    <div class="hero-arch-wrap">
      <div class="hero-arch">
        <svg class="arch-svg" viewBox="0 0 360 460" role="img" aria-label="拱形展柜里，一座空展台在灯光下等待第一件展品">
          <defs>
            <linearGradient id="archBg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0" stop-color="#275c55"/>
              <stop offset=".55" stop-color="#173c38"/>
              <stop offset="1" stop-color="#0d2724"/>
            </linearGradient>
            <radialGradient id="archSpot" cx="50%" cy="16%" r="72%">
              <stop offset="0" stop-color="#f4d79f" stop-opacity=".42"/>
              <stop offset=".55" stop-color="#f4d79f" stop-opacity=".08"/>
              <stop offset="1" stop-color="#f4d79f" stop-opacity="0"/>
            </radialGradient>
            <linearGradient id="pedestal" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stop-color="#f0e5cd"/>
              <stop offset="1" stop-color="#c9b590"/>
            </linearGradient>
            <pattern id="archGrid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" fill="none" stroke="#f7f1e4" stroke-opacity=".055" stroke-width="1"/>
            </pattern>
          </defs>
          <path d="M24 448V172A156 156 0 0 1 336 172V448Z" fill="url(#archBg)"/>
          <path d="M24 448V172A156 156 0 0 1 336 172V448Z" fill="url(#archGrid)"/>
          <path d="M24 448V172A156 156 0 0 1 336 172V448Z" fill="url(#archSpot)"/>
          <path d="M24 448V172A156 156 0 0 1 336 172V448" fill="none" stroke="#d8bd8a" stroke-opacity=".65" stroke-width="1.5"/>
          <path d="M40 448V174A140 140 0 0 1 320 174V448" fill="none" stroke="#f7f1e4" stroke-opacity=".14" stroke-width="1"/>
          <rect x="126" y="128" width="108" height="176" rx="54" fill="#f7f1e4" fill-opacity=".035" stroke="#f7f1e4" stroke-opacity=".3" stroke-width="1.2" stroke-dasharray="2 5"/>
          <ellipse cx="180" cy="404" rx="92" ry="14" fill="#0b1f1d" fill-opacity=".55"/>
          <path d="M108 400H252L240 372H120Z" fill="url(#pedestal)"/>
          <rect x="136" y="332" width="88" height="40" fill="url(#pedestal)"/>
          <rect x="124" y="320" width="112" height="14" rx="2" fill="#f6eddc"/>
          <rect x="136" y="334" width="88" height="5" fill="#b8a37d" fill-opacity=".55"/>
          <ellipse cx="180" cy="316" rx="42" ry="8" fill="#f4d79f" fill-opacity=".14"/>
          <path d="M180 284v20M171 294l9 10 9-10" fill="none" stroke="#d8bd8a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" opacity=".8"/>
          <circle cx="86" cy="220" r="2" fill="#d8bd8a" opacity=".55"/>
          <circle cx="272" cy="176" r="1.5" fill="#f7f1e4" opacity=".5"/>
          <circle cx="292" cy="256" r="2.2" fill="#d8bd8a" opacity=".4"/>
          <circle cx="70" cy="310" r="1.5" fill="#f7f1e4" opacity=".35"/>
          <circle cx="248" cy="126" r="1.3" fill="#f7f1e4" opacity=".45"/>
          <path d="M82 160l3 7 7 3-7 3-3 7-3-7-7-3 7-3Z" fill="#d8bd8a" opacity=".55"/>
          <path d="M286 340l2.4 5.6 5.6 2.4-5.6 2.4-2.4 5.6-2.4-5.6-5.6-2.4 5.6-2.4Z" fill="#d8bd8a" opacity=".35"/>
          <rect x="146" y="414" width="68" height="18" rx="2" fill="#f7f1e4" fill-opacity=".09" stroke="#f7f1e4" stroke-opacity=".16"/>
          <path d="M156 423h48" stroke="#f7f1e4" stroke-opacity=".35" stroke-width="1.5" stroke-linecap="round"/>
          <path d="M24 448H336" stroke="#d8bd8a" stroke-opacity=".35" stroke-width="1.2"/>
        </svg>
      </div>
      <div class="archive-card">
        <div class="archive-card-head"><span>A67 · 入藏登记卡</span><span>NO. 000</span></div>
        <p class="archive-card-title">空展柜</p>
        <dl class="archive-card-rows">
          <div><dt>年代</dt><dd>2025—2029</dd></div>
          <div><dt>出土地</dt><dd>浙鳌中学</dd></div>
          <div><dt>状态</dt><dd>持续征集中</dd></div>
        </dl>
        <div class="archive-card-foot"><span class="barcode" aria-hidden="true"></span><span>等待第一件藏品</span></div>
        <span class="seal-stamp" aria-hidden="true"><span>开馆</span><span>纪念</span></span>
      </div>
      <span class="hero-side-label" aria-hidden="true">线上常设展厅 · A6 / A7 · EST. 2026</span>
    </div>
  </div>`
}

export function homePage({ entries, pages }) {
  const stats = contentStats(entries, pages)
  const events = entries.filter((entry) => entry.type === 'event')
  const artifacts = entries.filter((entry) => entry.type === 'artifact')
  const classes = entries.filter((entry) => entry.type === 'class')
  const featuredEvents = events
    .filter((entry) => entry.featured)
    .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99))
    .slice(0, 3)
  const featuredArtifacts = artifacts
    .filter((entry) => entry.featured)
    .sort((a, b) => (a.featuredOrder || 99) - (b.featuredOrder || 99))
    .slice(0, 3)
  const latestChanges = diverseChanges(entries, pages, 6)
  const wantedMini = pickDiverseWanted(5)
  const railSlugs = ['opening-day', 'sports-meet', 'adult-ceremony', 'gaokao-days']
  const railEvents = railSlugs
    .map((slug) => events.find((entry) => entry.slug === slug))
    .filter(Boolean)

  const content = `
  <section class="hero">
    <div class="wrap hero-grid">
      <div class="hero-copy">
        <p class="hero-kicker"><span class="pulse-dot" aria-hidden="true"></span>创刊号 · 2026.12.25 开馆</p>
        <h1>把四年，存进<br><span class="hero-em">一座小博物馆</span>。</h1>
        <p class="hero-lead">这里是浙鳌中学 2029 届 A6、A7 班的共同记忆档案馆。2026 年入学，2029 年毕业；因为是提前招班级，我们的故事其实从 2025 年就开始了。我们记下一起经历过的大事，也为一截粉笔头、一张纸条、一件洗不干净的班服编号建档。</p>
        <div class="hero-actions">
          <a class="btn btn-primary btn-lg" href="${url('/preface/')}">阅读创刊词 ${icon('arrowRight', '', 18)}</a>
          <a class="btn btn-ghost btn-lg" href="#collections">进馆看看 ${icon('arrowRight', 'icon-down', 18)}</a>
        </div>
        <dl class="hero-meta">
          <div><dt>提前招</dt><dd>2025</dd></div>
          <div><dt>入学</dt><dd>2026.09</dd></div>
          <div><dt>毕业</dt><dd>2029.06</dd></div>
          <div><dt>开馆</dt><dd>2026.12.25</dd></div>
        </dl>
      </div>
      ${heroVisual()}
    </div>
  </section>

  <section class="stats-band" aria-label="馆藏概览">
    <div class="wrap stats-grid">
      <div class="stat"><span class="stat-num">${String(stats.events).padStart(2, '0')}</span><span class="stat-body"><strong>场重大活动</strong><small>${stats.events ? '从开学到高考，按时间归档' : '空着，等第一篇入馆'}</small></span></div>
      <div class="stat"><span class="stat-num">${String(stats.artifacts).padStart(2, '0')}</span><span class="stat-body"><strong>篇文物手记</strong><small>${stats.artifacts ? '已编号的旧物与记忆线索' : '展柜还空着，等第 001 号'}</small></span></div>
      <div class="stat"><span class="stat-num">${String(wanted.length).padStart(2, '0')}</span><span class="stat-body"><strong>条待撰条目</strong><small>等着亲历者认领与落笔</small></span></div>
      <div class="stat"><span class="stat-num">04<small>年</small></span><span class="stat-body"><strong>2025 — 2029</strong><small>两间教室，同一段青春</small></span></div>
    </div>
  </section>

  <section class="section home-section" id="events-teaser">
    <div class="wrap">
      ${sectionHead({
        no: '01',
        kicker: `${CATEGORIES.event.volume} · ${CATEGORIES.event.en}`,
        title: '重大活动',
        desc: '四年里那些被写进日程表、后来被写进记忆里的大事。从 2025 年提前招开始，按时间顺序排列。',
        actionHref: url('/events/'),
        actionLabel: events.length ? `全部 ${events.length} 篇` : '活动目录',
      })}
      ${
        featuredEvents.length
          ? `<div class="event-cards">${featuredEvents.map((entry) => eventCard(entry, events.indexOf(entry))).join('')}</div>`
          : emptyCase({
              mark: 'E-01',
              kicker: '卷一 · 空展柜',
              title: '活动条目还空着，等第一场记忆入馆。',
              text: '从 2025 年的提前招、2026 年秋天的开学日，到 2029 年 6 月的高考，四年里总有一件事值得被写下来。不用写得像作文，一个准确的时间、一个别人写不出来的细节，就很好。',
              actions: [
                { label: '写第一篇活动', href: url('/contribute/?type=event#draft'), style: 'primary' },
                { label: '挑一个待撰题目', href: url('/events/'), style: 'text' },
              ],
            })
      }
      <div class="section-footnote">
        <span>${icon('star', '', 15)} 还想看别的？</span>
        <a class="text-link" href="${url('/events/')}">按学年浏览全部活动 ${icon('arrowRight', '', 15)}</a>
      </div>
    </div>
  </section>

  <section class="gallery-band" id="collections">
    <div class="wrap">
      ${sectionHead({
        no: '02',
        kicker: `${CATEGORIES.artifact.volume} · ${CATEGORIES.artifact.en}`,
        title: '文物手记',
        desc: '不是每一件重要的东西都摆在荣誉柜里。粉笔头、小纸条、饭卡、班服——这里为它们编号、建档、写手记。',
        actionHref: url('/artifacts/'),
        actionLabel: artifacts.length ? `全部 ${artifacts.length} 篇` : '文物目录',
        dark: true,
      })}
      <div class="gallery-grid${featuredArtifacts.length ? '' : ' is-empty'}">
        ${featuredArtifacts.map((entry) => artifactCard(entry, { mode: 'gallery' })).join('')}
        <div class="gallery-cta">
          <span class="gallery-cta-no">A67-???</span>
          <h3>下一号文物，<br>还在你的抽屉里。</h3>
          <p>${wanted.length} 个条目正在等待亲历者认领，也可以带着你自己的题目来写。</p>
          <a class="btn btn-cream" href="${url('/contribute/#wanted')}">认领一个条目 ${icon('arrowRight', '', 17)}</a>
        </div>
      </div>
    </div>
  </section>

  <section class="section home-section timeline-teaser-section">
    <div class="wrap">
      <div class="timeline-teaser-grid">
        <div class="timeline-teaser-copy">
          <div class="timeline-teaser-label">
            <span class="section-no" aria-hidden="true">03</span>
            <p class="kicker">卷三 · CHRONICLE</p>
          </div>
          <h2 class="section-title">四年，一条线</h2>
          <p>从 2025 年提前招算起，到 2029 年 6 月交卷离开。把散落的条目按时间排好，才看清我们走了多远。</p>
          <a class="btn btn-ghost" href="${url('/timeline/')}">查看完整编年史 ${icon('arrowRight', '', 17)}</a>
        </div>
        <div class="timeline-rail${railEvents.length ? '' : ' is-empty'}">
          ${
            railEvents.length
              ? railEvents
                  .map(
                    (entry, index) => `<a class="rail-item" href="${entry.href}">
                <span class="rail-dot" aria-hidden="true"></span>
                <span class="rail-no">${String(index + 1).padStart(2, '0')}</span>
                <span class="rail-date">${esc(entry.dateLabel)}</span>
                <span class="rail-title">${esc(entry.title.split('：')[0])}</span>
                <span class="rail-more">${icon('arrowUpRight', '', 15)}</span>
              </a>`,
                  )
                  .join('')
              : `<div class="rail-empty">
                  <p class="rail-empty-kicker">时间线还是空的</p>
                  <p class="rail-empty-title">等第一场活动写进来，<br>它就会落在这条线上。</p>
                  <a class="text-link" href="${url('/contribute/?type=event')}#draft">写下第一件事 ${icon('arrowRight', '', 15)}</a>
                </div>`
          }
        </div>
      </div>
    </div>
  </section>

  <section class="section home-section classes-section">
    <div class="wrap">
      ${sectionHead({
        no: '04',
        kicker: `${CATEGORIES.class.volume} · ${CATEGORIES.class.en}`,
        title: '班级档案',
        desc: 'A6 与 A7，两间教室，两群把四年过成不同形状的人。档案才刚开了个头，等你来补第一块砖。',
        actionHref: url('/classes/'),
        actionLabel: '班级档案',
      })}
      ${
        classes.length
          ? `<div class="class-grid">${classes.map(classCard).join('')}</div>`
          : emptyCase({
              mark: 'CLASS',
              kicker: '卷四 · 空档案袋',
              title: 'A6 与 A7 的班级档案，等亲历者来写第一行。',
              text: '班主任的一句口头禅、班歌里总被唱错的那一句、班徽上没人说得清含义的图案——这些只有本班人才知道的细节，就是班级档案最好的开头。',
              actions: [
                { label: '写一条班级记忆', href: url('/contribute/#draft'), style: 'primary' },
                { label: '查看班级档案', href: url('/classes/'), style: 'text' },
              ],
            })
      }
    </div>
  </section>

  <section class="section home-section home-split-section">
    <div class="wrap home-split">
      <div class="recent-panel">
        <div class="panel-head">
          <div><p class="kicker">维基日志</p><h2 class="panel-title">最近更改</h2></div>
          <a class="text-link" href="${url('/changes/')}">全部更改 ${icon('arrowRight', '', 15)}</a>
        </div>
        <div class="changes-mini">
          ${latestChanges
            .map(
              (entry) => `<a class="change-mini" href="${entry.href}">
                <span class="change-mini-date">${esc(entry.updatedLabel)}</span>
                <span class="change-mini-main">
                  <span class="change-mini-meta">${esc(entry.type === 'page' ? entry.kicker || '本站' : entry.catalog || typeLabel(entry.type))}</span>
                  <strong>${esc(entry.title)}</strong>
                  <small>${esc(entry.changeNote)} · ${esc(entry.author)}</small>
                </span>
                <span class="change-mini-arrow">${icon('arrowRight', '', 16)}</span>
              </a>`,
            )
            .join('')}
        </div>
      </div>
      <div class="wanted-panel">
        <div class="panel-head">
          <div><p class="kicker">开放认领</p><h2 class="panel-title">待撰条目</h2></div>
          <a class="text-link" href="${url('/contribute/#wanted')}">全部 ${wanted.length} 条 ${icon('arrowRight', '', 15)}</a>
        </div>
        <ul class="wanted-mini">
          ${wantedMini
            .map(
              (item) => `<li><a href="${wantedClaimLink(item)}">
                <span class="wanted-mini-type">${item.type === 'artifact' ? '文物' : '活动'}</span>
                <span class="wanted-mini-title">${esc(item.title)}</span>
                <span class="wanted-mini-arrow">${icon('arrowRight', '', 15)}</span>
              </a></li>`,
            )
            .join('')}
        </ul>
        <p class="wanted-panel-note">挑一个最想吐槽的，直接认领；或者带着你自己的题目来写。不会写代码也没关系。</p>
      </div>
    </div>
  </section>

  <section class="cta-band">
    <div class="wrap cta-inner">
      <span class="cta-seal" aria-hidden="true"><span>征</span><span>集</span></span>
      <div class="cta-copy">
        <p class="kicker">写给每一位亲历者</p>
        <h2>这座博物馆，还缺一件展品。</h2>
        <p>它可能是一张还夹在书里的纸条，也可能只是你忽然想起的一句话。把它写下来，它就有了编号。</p>
      </div>
      <div class="cta-actions">
        <a class="btn btn-primary btn-lg" href="${url('/contribute/')}">参与编写 ${icon('arrowRight', '', 18)}</a>
        <a class="btn btn-ghost btn-lg" href="${url('/index/')}">浏览全部条目</a>
      </div>
    </div>
  </section>`

  return layout({
    title: null,
    description: site.description,
    canonicalPath: '/',
    activeNav: 'home',
    bodyClass: 'home-page',
    content,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      name: site.name,
      alternateName: site.fullName,
      url: site.url,
      description: site.description,
      inLanguage: 'zh-CN',
    },
  })
}

export function eventsPage({ entries }) {
  const allEvents = entries.filter((entry) => entry.type === 'event')
  const content = `
  <section class="page-hero">
    <div class="wrap page-hero-inner">
      <div class="page-hero-copy">
        <p class="kicker">${CATEGORIES.event.volume} · ${CATEGORIES.event.en}</p>
        <h1 class="page-title">重大活动</h1>
        <p class="page-desc">${CATEGORIES.event.description}</p>
      </div>
      <div class="page-hero-side">
        <span class="page-hero-no" aria-hidden="true">01</span>
        <dl class="page-hero-meta">
          <div><dt>条目</dt><dd>${allEvents.length} 篇</dd></div>
          <div><dt>跨度</dt><dd>2025 — 2029</dd></div>
          <div><dt>状态</dt><dd>真实投稿 · 持续修订</dd></div>
        </dl>
      </div>
    </div>
  </section>
  <section class="section page-content" data-filter-root>
    <div class="wrap">
      ${
        allEvents.length
          ? `${filterBar(
              [
                { label: '全部', value: 'all' },
                { label: '提前招', value: '提前招' },
                { label: '高一', value: '高一' },
                { label: '高二', value: '高二' },
                { label: '高三', value: '高三' },
              ],
              { total: allEvents.length, unit: '条' },
            )}
      <div class="event-ledger">
        ${allEvents
          .map(
            (entry, index) =>
              `<div class="ledger-wrap" data-filter-item data-filter-value="${esc(entry.grade)}">${ledgerRow(entry, index)}</div>`,
          )
          .join('')}
      </div>
      <p class="filter-empty" data-filter-empty hidden>这个学年还没有条目。要不要来补第一篇？</p>`
          : emptyCase({
              mark: 'E-01',
              kicker: '卷一 · 零篇入藏',
              title: '活动档案还是空的，第一场活动等你来写。',
              text: '开学、军训、元旦汇演、校运会、成人礼、首考、百日、高考——挑一件你最有话说的。下面这些待撰题目也可以直接认领，草稿生成器会自动帮你选好类型、填好标题。',
              actions: [
                { label: '写第一篇活动', href: url('/contribute/?type=event#draft'), style: 'primary' },
                { label: '挑一个待撰题目', href: '#wanted-events', style: 'text' },
              ],
            })
      }
    </div>
  </section>
  <section class="section section-tight page-content">
    <div class="wrap">
      ${wantedBlock({
        type: 'event',
        id: 'wanted-events',
        heading: '这些活动还没有被写下来',
        intro: '活动条目最珍贵的部分，是只有本班人才知道的视角。认领一条，草稿生成器会自动选好类型并填上标题。',
      })}
    </div>
  </section>`

  return layout({
    title: '重大活动',
    description: CATEGORIES.event.description,
    canonicalPath: '/events/',
    activeNav: 'events',
    bodyClass: 'index-page',
    content,
  })
}

export function artifactsPage({ entries }) {
  const allArtifacts = entries.filter((entry) => entry.type === 'artifact')
  const wantedArtifacts = wanted.filter((item) => item.type === 'artifact')
  const total = allArtifacts.length + wantedArtifacts.length
  const content = `
  <section class="page-hero page-hero-artifacts">
    <div class="wrap page-hero-inner">
      <div class="page-hero-copy">
        <p class="kicker">${CATEGORIES.artifact.volume} · ${CATEGORIES.artifact.en}</p>
        <h1 class="page-title">文物手记</h1>
        <p class="page-desc">${CATEGORIES.artifact.description}</p>
      </div>
      <div class="page-hero-side">
        <span class="page-hero-no" aria-hidden="true">02</span>
        <dl class="page-hero-meta">
          <div><dt>已建档</dt><dd>${allArtifacts.length} 篇</dd></div>
          <div><dt>待认领</dt><dd>${wantedArtifacts.length} 件</dd></div>
          <div><dt>馆藏编号</dt><dd>A67-001 起</dd></div>
        </dl>
      </div>
    </div>
  </section>
  <section class="section page-content" data-filter-root>
    <div class="wrap">
      ${filterBar(
        [
          { label: '全部', value: 'all' },
          { label: '馆藏手记', value: 'written' },
          { label: '待认领', value: 'wanted' },
        ],
        { total, unit: '项' },
      )}
      ${
        allArtifacts.length
          ? ''
          : emptyCase({
              mark: 'A67-001',
              kicker: '卷二 · 空展台',
              title: '馆藏手记还空着，第 001 号等你来写。',
              text: '下面 6 件是正在征集线索的旧物——可以挑一件认领，也可以完全另起一题，写写你抽屉里那件舍不得扔的东西。',
              actions: [
                { label: '写下第 001 号', href: url('/contribute/?type=artifact#draft'), style: 'primary' },
              ],
            })
      }
      <div class="catalog-grid">
        ${allArtifacts
          .map(
            (entry) =>
              `<div class="filter-item" data-filter-item data-filter-value="written">${artifactCard(entry, { mode: 'catalog' })}</div>`,
          )
          .join('')}
        ${wantedArtifacts
          .map(
            (item, index) =>
              `<div class="filter-item" data-filter-item data-filter-value="wanted">${wantedCard(item, { index })}</div>`,
          )
          .join('')}
      </div>
      <p class="filter-empty" data-filter-empty hidden>馆藏手记还空着。<a class="text-link" href="${url('/contribute/?type=artifact')}#draft">写下第 001 号 ${icon('arrowRight', '', 15)}</a></p>
      <div class="artifact-guide">
        <div class="artifact-guide-head">
          <p class="kicker">入藏指南</p>
          <h2>怎样给一件旧物建档？</h2>
          <p>不需要它值钱，也不需要它完整。按下面三步写，就是一篇合格的文物手记。</p>
        </div>
        <ol class="guide-steps">
          <li><span class="guide-no">01</span><h3>先看它是什么</h3><p>形状、颜色、材质、磨损的位置。写得越具体，别人越能看见它。</p></li>
          <li><span class="guide-no">02</span><h3>再想它从哪来</h3><p>在哪间教室、哪个抽屉、谁的手里被发现？现在是还在，还是下落不明？</p></li>
          <li><span class="guide-no">03</span><h3>最后写一段手记</h3><p>抓住一个只有你记得的瞬间。不用升华，写到它现在躺在哪里就很好。</p></li>
        </ol>
        <a class="btn btn-primary" href="${url('/contribute/')}#draft">${icon('edit', '', 17)} 写下我的文物手记</a>
      </div>
    </div>
  </section>`

  return layout({
    title: '文物手记',
    description: CATEGORIES.artifact.description,
    canonicalPath: '/artifacts/',
    activeNav: 'artifacts',
    bodyClass: 'index-page artifacts-index',
    content,
  })
}

export function classesPage({ entries }) {
  const classes = entries.filter((entry) => entry.type === 'class')
  const prompts = [
    { item: wanted.find((w) => w.id === 'class-culture') },
    { item: wanted.find((w) => w.id === 'class-badge') },
    { item: wanted.find((w) => w.id === 'mistake-book') },
    { item: wanted.find((w) => w.id === 'evening-study') },
  ].filter((entry) => entry.item)

  const content = `
  <section class="page-hero">
    <div class="wrap page-hero-inner">
      <div class="page-hero-copy">
        <p class="kicker">${CATEGORIES.class.volume} · ${CATEGORIES.class.en}</p>
        <h1 class="page-title">班级档案</h1>
        <p class="page-desc">${CATEGORIES.class.description}</p>
      </div>
      <div class="page-hero-side">
        <span class="page-hero-no" aria-hidden="true">04</span>
        <dl class="page-hero-meta">
          <div><dt>班级</dt><dd>A6 · A7</dd></div>
          <div><dt>届别</dt><dd>${esc(site.cohort)}</dd></div>
          <div><dt>状态</dt><dd>持续编写</dd></div>
        </dl>
      </div>
    </div>
  </section>
  <section class="section page-content">
    <div class="wrap">
      ${
        classes.length
          ? `<div class="class-grid class-grid-index">${classes.map(classCard).join('')}</div>`
          : emptyCase({
              mark: 'CLASS',
              kicker: '卷四 · 空档案袋',
              title: 'A6 与 A7 的班级档案，还没落笔。',
              text: '班级档案按班分别建立：班主任、班歌、班训、班徽，以及只有本班人才懂的梗。等亲历者带着真实信息来填第一行——记不清的就写“待考”，不用猜。',
              actions: [
                { label: '写一条班级记忆', href: url('/contribute/#draft'), style: 'primary' },
                { label: '查看编辑规范', href: url('/about/'), style: 'text' },
              ],
            })
      }
      <div class="class-callout">
        <div class="class-callout-copy">
          <p class="kicker">班级档案待补清单</p>
          <h2>先从一件小事开始，把一个班写活。</h2>
          <p>不用等有人写出完整的班史。班主任的一句口头禅、班歌里总被唱错的那一句、班徽上没人说得清含义的图案，都是档案里最好的第一行。</p>
          <div class="class-callout-actions">
            <a class="btn btn-primary" href="${url('/contribute/')}#draft">${icon('edit', '', 17)} 写一条班级记忆</a>
            <a class="btn btn-ghost" href="${url('/about/')}">查看编辑规范</a>
          </div>
        </div>
        <ul class="class-prompt-list">
          ${prompts
            .map(
              ({ item }) => `<li><a href="${wantedClaimLink(item)}">
                <span class="class-prompt-type">${item.type === 'artifact' ? '文物' : '活动'}</span>
                <span class="class-prompt-title">${esc(item.title)}</span>
                <span class="class-prompt-arrow">${icon('arrowRight', '', 16)}</span>
              </a></li>`,
            )
            .join('')}
        </ul>
      </div>
    </div>
  </section>`

  return layout({
    title: '班级档案',
    description: CATEGORIES.class.description,
    canonicalPath: '/classes/',
    activeNav: 'classes',
    bodyClass: 'index-page',
    content,
  })
}

function timelineItemForEvent(entry) {
  return `<article class="timeline-item">
    <div class="timeline-date"><span class="timeline-date-main">${esc(entry.dateLabel)}</span><span class="timeline-date-term">${esc(entry.term)}</span></div>
    <div class="timeline-axis" aria-hidden="true"><span class="timeline-dot"></span></div>
    <div class="timeline-card">
      <div class="timeline-card-top">
        <span class="timeline-tag">${esc(typeLabel(entry.type))}</span>
        ${statusBadge(entry.status, entry.statusTone)}
      </div>
      <h3 class="timeline-title"><a href="${entry.href}">${esc(entry.title)}</a></h3>
      <p class="timeline-summary">${esc(entry.summary)}</p>
      <a class="timeline-more" href="${entry.href}">阅读条目 ${icon('arrowRight', '', 15)}</a>
    </div>
  </article>`
}

function timelineItemForMilestone(item, index) {
  const title = item.href ? `<a href="${url(item.href)}">${esc(item.title)}</a>` : esc(item.title)
  return `<article class="timeline-item is-milestone">
    <div class="timeline-date"><span class="timeline-date-main">${esc(item.dateLabel)}</span><span class="timeline-date-term">${esc(item.tag)}</span></div>
    <div class="timeline-axis" aria-hidden="true"><span class="timeline-dot"></span></div>
    <div class="timeline-card">
      <div class="timeline-card-top"><span class="timeline-tag timeline-tag-gold">${esc(item.tag)}</span><span class="timeline-milestone-no">M-${String(index + 1).padStart(2, '0')}</span></div>
      <h3 class="timeline-title">${title}</h3>
      <p class="timeline-summary">${esc(item.summary)}</p>
    </div>
  </article>`
}

export function timelinePage({ entries }) {
  const events = entries.filter((entry) => entry.type === 'event')
  const content = `
  <section class="page-hero">
    <div class="wrap page-hero-inner">
      <div class="page-hero-copy">
        <p class="kicker">卷三 · CHRONICLE</p>
        <h1 class="page-title">四年编年史</h1>
        <p class="page-desc">把散落在各个条目里的日子按时间排好：从 2025 年提前招算起，到 2029 年盛夏交卷离开。每一段都还有空白，等你把亲历的那一天填进去。</p>
      </div>
      <div class="page-hero-side">
        <span class="page-hero-no" aria-hidden="true">线</span>
        <dl class="page-hero-meta">
          <div><dt>活动</dt><dd>${events.length} 篇</dd></div>
          <div><dt>学年</dt><dd>提前招 — 高三</dd></div>
          <div><dt>更新</dt><dd>持续补写</dd></div>
        </dl>
      </div>
    </div>
  </section>
  <section class="section page-content" data-filter-root>
    <div class="wrap timeline-wrap">
      ${filterBar(
        [
          { label: '全部', value: 'all' },
          { label: '提前招', value: '提前招' },
          { label: '高一', value: '高一' },
          { label: '高二', value: '高二' },
          { label: '高三', value: '高三' },
          { label: '站史', value: 'site' },
        ],
        {},
      )}
      ${GRADES.map((grade) => {
        const gradeEvents = events
          .filter((entry) => entry.grade === grade.key)
          .sort((a, b) => a.sortDate.localeCompare(b.sortDate))
        return `<section class="grade-block" data-filter-item data-filter-value="${esc(grade.key)}">
          <header class="grade-head">
            <span class="grade-index" aria-hidden="true">${esc(grade.index)}</span>
            <div class="grade-head-text">
              <p class="kicker">${esc(grade.years)}</p>
              <h2 class="grade-title">${esc(grade.title)}</h2>
              <p class="grade-blurb">${esc(grade.blurb)}</p>
            </div>
          </header>
          <div class="timeline-list">
            ${gradeEvents.length ? gradeEvents.map(timelineItemForEvent).join('') : `<div class="timeline-empty"><p>这一学年的条目还空着。</p><a class="text-link" href="${url('/events/')}">去活动页认领 ${icon('arrowRight', '', 15)}</a></div>`}
          </div>
          <div class="grade-foot">
            <a class="text-link" href="${url('/contribute/')}#draft">这一学年还有什么事？补一条 ${icon('arrowRight', '', 15)}</a>
          </div>
        </section>`
      }).join('')}
      <section class="grade-block grade-block-site" data-filter-item data-filter-value="site">
        <header class="grade-head">
          <span class="grade-index" aria-hidden="true">∞</span>
          <div class="grade-head-text">
            <p class="kicker">2026 — 以后</p>
            <h2 class="grade-title">站史 · 小博物馆纪事</h2>
            <p class="grade-blurb">小博物馆从 2026 年 12 月 25 日开馆。它会和我们的四年一起，继续写下去。</p>
          </div>
        </header>
        <div class="timeline-list">
          ${siteMilestones.map(timelineItemForMilestone).join('')}
        </div>
      </section>
    </div>
  </section>`

  return layout({
    title: '四年编年史',
    description: '浙鳌中学 2029 届 A6、A7 班四年时间线：从 2025 年提前招，到 2026 年入学、2029 年夏季高考。',
    canonicalPath: '/timeline/',
    activeNav: 'timeline',
    bodyClass: 'timeline-page',
    content,
  })
}

export function changesPage({ entries, pages }) {
  const items = sortForChanges([...entries, ...pages])
  const content = `
  <section class="page-hero page-hero-compact">
    <div class="wrap page-hero-inner">
      <div class="page-hero-copy">
        <p class="kicker">维基日志 · RECENT CHANGES</p>
        <h1 class="page-title">最近更改</h1>
        <p class="page-desc">这里记录每一条新增与修订。开馆当天先上线了创刊词、关于本站与参与编写三页；此后每一条同学投稿入馆、每一次补写修订，都会在这里留下日期与署名。</p>
      </div>
      <div class="page-hero-side">
        <span class="page-hero-no" aria-hidden="true">日</span>
        <dl class="page-hero-meta">
          <div><dt>条目</dt><dd>${items.length} 篇</dd></div>
          <div><dt>最近更新</dt><dd>${esc(items[0]?.updatedLabel || site.launchLabel)}</dd></div>
        </dl>
      </div>
    </div>
  </section>
  <section class="section page-content">
    <div class="wrap wrap-narrow">
      <div class="change-list">
        ${items
          .map(
            (entry) => `<article class="change-row">
              <div class="change-row-date">
                <span class="change-row-date-main">${esc(entry.updatedLabel)}</span>
                <span class="change-row-date-sub">${esc(entry.type === 'event' ? entry.term : entry.type === 'artifact' ? entry.catalog || '文物' : typeLabel(entry.type))}</span>
              </div>
              <div class="change-row-main">
                <div class="change-row-top">
                  <span class="change-row-cat">${esc(entry.type === 'page' ? entry.kicker || '本站' : typeLabel(entry.type))}</span>
                  ${statusBadge(entry.status, entry.statusTone)}
                </div>
                <h2 class="change-row-title"><a href="${entry.href}">${esc(entry.title)}</a></h2>
                <p class="change-row-note">${esc(entry.changeNote)} · ${esc(entry.author)}</p>
              </div>
              <a class="change-row-link" href="${entry.href}" aria-label="打开《${esc(entry.title)}》">${icon('arrowRight', '', 20)}</a>
            </article>`,
          )
          .join('')}
      </div>
      <div class="changes-cta">
        <p>想让自己补的那一句出现在这里？</p>
        <a class="btn btn-primary" href="${url('/contribute/')}">${icon('edit', '', 17)} 参与编写</a>
      </div>
    </div>
  </section>`

  return layout({
    title: '最近更改',
    description: 'A6·A7 维基的条目更新日志。',
    canonicalPath: '/changes/',
    activeNav: '',
    bodyClass: 'changes-page',
    content,
  })
}

export function indexPage({ entries, pages }) {
  const events = entries.filter((entry) => entry.type === 'event')
  const artifacts = entries.filter((entry) => entry.type === 'artifact')
  const classes = entries.filter((entry) => entry.type === 'class')
  const docPages = pages.slice()
  const special = [
    { title: '四年编年史', href: url('/timeline/'), meta: '按时间线阅读' },
    { title: '最近更改', href: url('/changes/'), meta: '更新日志' },
    { title: '条目索引', href: url('/index/'), meta: '你正在这里' },
  ]
  const content = `
  <section class="page-hero page-hero-compact">
    <div class="wrap page-hero-inner">
      <div class="page-hero-copy">
        <p class="kicker">站点地图 · ALL ENTRIES</p>
        <h1 class="page-title">条目索引</h1>
        <p class="page-desc">本站全部条目与页面的总目录。也可以用右上角的搜索（快捷键 <kbd>/</kbd> 或 <kbd>Ctrl K</kbd>）直接找。</p>
      </div>
      <div class="page-hero-side">
        <span class="page-hero-no" aria-hidden="true">目</span>
        <dl class="page-hero-meta">
          <div><dt>全部页面</dt><dd>${entries.length + pages.length} 篇</dd></div>
          <div><dt>条目</dt><dd>${entries.length} 篇</dd></div>
        </dl>
      </div>
    </div>
  </section>
  <section class="section page-content">
    <div class="wrap">
      <div class="index-grid">
        <div class="index-card">
          <div class="index-card-head"><span class="index-no">01</span><div><h2>重大活动</h2><p>${events.length} 篇 · 按时间顺序</p></div><a class="text-link" href="${url('/events/')}">栏目页 ${icon('arrowRight', '', 15)}</a></div>
          <ol class="index-list">
            ${
              events.length
                ? events.map((entry, index) => `<li><a href="${entry.href}"><span class="index-meta">E-${String(index + 1).padStart(2, '0')} · ${esc(entry.dateLabel)}</span><span class="index-title">${esc(entry.title)}</span></a></li>`).join('')
                : `<li class="index-empty">还没有活动条目。<a href="${url('/contribute/?type=event#draft')}">写第一篇 ${icon('arrowRight', '', 14)}</a></li>`
            }
          </ol>
        </div>
        <div class="index-card">
          <div class="index-card-head"><span class="index-no">02</span><div><h2>文物手记</h2><p>${artifacts.length} 篇 · 按馆藏编号</p></div><a class="text-link" href="${url('/artifacts/')}">栏目页 ${icon('arrowRight', '', 15)}</a></div>
          <ol class="index-list">
            ${
              artifacts.length
                ? artifacts.map((entry) => `<li><a href="${entry.href}"><span class="index-meta">${esc(entry.catalog || 'A67')}</span><span class="index-title">${esc(entry.title)}</span></a></li>`).join('')
                : `<li class="index-empty">还没有馆藏手记。<a href="${url('/contribute/?type=artifact#draft')}">写下第 001 号 ${icon('arrowRight', '', 14)}</a></li>`
            }
          </ol>
        </div>
        <div class="index-card">
          <div class="index-card-head"><span class="index-no">03</span><div><h2>班级档案</h2><p>${classes.length} 篇 · A6 与 A7</p></div><a class="text-link" href="${url('/classes/')}">栏目页 ${icon('arrowRight', '', 15)}</a></div>
          <ol class="index-list">
            ${
              classes.length
                ? classes.map((entry) => `<li><a href="${entry.href}"><span class="index-meta">${esc(entry.className || '班级')} · ${esc(entry.cohort || site.cohort)}</span><span class="index-title">${esc(entry.title)}</span></a></li>`).join('')
                : `<li class="index-empty">班级档案待建立。<a href="${url('/contribute/#draft')}">写一条班级记忆 ${icon('arrowRight', '', 14)}</a></li>`
            }
          </ol>
          <div class="index-divider"></div>
          <div class="index-card-head index-card-head-sub"><div><h3>说明与动态</h3><p>本站页面</p></div></div>
          <ol class="index-list">
            ${docPages.map((entry) => `<li><a href="${entry.href}"><span class="index-meta">${esc(entry.kicker || '本站')}</span><span class="index-title">${esc(entry.title)}</span></a></li>`).join('')}
            ${special.map((item) => `<li><a href="${item.href}"><span class="index-meta">${esc(item.meta)}</span><span class="index-title">${esc(item.title)}</span></a></li>`).join('')}
          </ol>
        </div>
      </div>
    </div>
  </section>`

  return layout({
    title: '条目索引',
    description: 'A6·A7 维基全部条目与页面索引。',
    canonicalPath: '/index/',
    activeNav: '',
    bodyClass: 'index-map-page',
    content,
  })
}

export function articlePage({ entry, allEntries }) {
  const cat = CATEGORIES[entry.type]
  const kicker =
    entry.type === 'event'
      ? `${cat.label} · ${entry.term} · ${entry.dateLabel}`
      : entry.type === 'artifact'
        ? `${cat.label} · ${entry.catalog}`
        : `${cat.label} · ${entry.cohort || ''}`
  const content = `
  <div class="page-shell article-page">
    <div class="wrap">
      <div class="article-container">
        ${breadcrumbs([{ label: '首页', href: url('/') }, { label: cat.label, href: url(cat.href) }], entry.title)}
        ${articleTabs(entry)}
        <div class="article-grid">
          <header class="article-head">
            <div class="article-kicker">
              <span class="kicker">${esc(kicker)}</span>
              ${statusBadge(entry.status, entry.statusTone)}
            </div>
            <h1 class="article-title">${esc(entry.title)}</h1>
            ${entry.subtitle ? `<p class="article-deck">${esc(entry.subtitle)}</p>` : ''}
            <div class="article-meta">
              <span>${icon('clock', '', 14)} 最后修订 ${esc(entry.updatedLabel)}</span>
              <span>${icon('edit', '', 14)} ${esc(entry.author)}</span>
              <span>${icon('eye', '', 14)} 约 ${entry.minutes} 分钟</span>
            </div>
            ${editorBanner(entry)}
          </header>
          <aside class="article-aside">
            ${infobox(entry)}
            ${tocBlock(entry.toc)}
            <div class="aside-help">
              <p class="aside-help-title">发现记错了？</p>
              <p>维基的每一页都可以被亲历者修订。改一个日期、补一个细节，或者来认领它的下一段。</p>
              <a class="text-link" href="${editUrl(entry.filePath)}" target="_blank" rel="noopener noreferrer">修订此页 ${icon('arrowUpRight', '', 15)}</a>
            </div>
          </aside>
          <div class="article-body prose">${entry.html}</div>
          ${articleFooter(entry, allEntries)}
        </div>
      </div>
    </div>
  </div>`

  return layout({
    title: entry.title,
    description: entry.summary,
    canonicalPath: entry.urlPath,
    activeNav: cat.key === 'event' ? 'events' : cat.key === 'artifact' ? 'artifacts' : 'classes',
    bodyClass: `article-body-page type-${entry.type}`,
    content,
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: entry.title,
      description: entry.summary,
      datePublished: entry.date || entry.updated,
      dateModified: entry.updated,
      inLanguage: 'zh-CN',
      author: { '@type': 'Organization', name: entry.author },
      publisher: { '@type': 'Organization', name: site.name },
      mainEntityOfPage: `${site.url}${entry.urlPath}`,
    },
  })
}

const PAGE_FOOT_CTAS = {
  preface: {
    kicker: '读完了创刊词',
    title: '下一步，去挑一件属于你的旧物。',
    text: '浏览已经建档的文物手记，或者带着你抽屉里的那一件，来写第 001 号。',
    primary: { label: '浏览文物手记', href: '/artifacts/' },
    secondary: { label: '参与编写', href: '/contribute/' },
  },
  about: {
    kicker: '馆规读完了',
    title: '认同这几条约定，就来写一条吧。',
    text: '投稿不需要 GitHub 账号，也不需要写得像作文。一个准确的日期、一个具体的细节，就很好。',
    primary: { label: '参与编写', href: '/contribute/' },
    secondary: { label: '提交 Issue 纠错', href: null, external: true },
  },
  contribute: {
    kicker: '接下来',
    title: '挑一个待撰条目，或者直接动笔。',
    text: '如果还没有想好写什么，下面的“待撰条目”里一定有你能吐槽两句的。',
    primary: { label: '查看待撰条目', href: '#wanted' },
    secondary: { label: '打开 GitHub 投稿 Issue', href: null, external: true },
  },
  teachers: {
    kicker: '名单还不完整',
    title: '还记得哪位老师？来补一行。',
    text: '班主任、任课老师、竞赛教练都可以补充；只写确定的信息，记不清的写“待考”，不用猜。',
    primary: { label: '参与编写', href: '/contribute/' },
    secondary: { label: '修订此页', href: null, external: true },
  },
  choir: {
    kicker: '相册还没有配齐图说',
    title: '认出照片里的班级、曲目或同学？来补一句。',
    text: '图说只写了画面与屏幕上的文字；如果你知道是哪一班、唱的哪首歌、台上是谁，欢迎补充或纠错。',
    primary: { label: '参与编写', href: '/contribute/' },
    secondary: { label: '修订此页', href: null, external: true },
  },
}

const DOC_NAV_BY_SLUG = {
  about: 'about',
  contribute: 'contribute',
  papers: 'papers',
  gallery: 'gallery',
  teachers: 'teachers',
  choir: 'gallery',
}

export function docPage({ entry, allEntries }) {
  const cta = PAGE_FOOT_CTAS[entry.slug] || {
    kicker: '本页可修订',
    title: '发现需要补充或修改的地方？',
    text: '欢迎直接编辑本页，或在 GitHub 提交 Issue。',
    primary: { label: '参与编写', href: '/contribute/' },
    secondary: { label: '修订此页', href: null, external: true },
  }
  const primaryHref = cta.primary.href ? url(cta.primary.href) : editUrl(entry.filePath)
  const secondaryHref = cta.secondary.href ? url(cta.secondary.href) : cta.secondary.external ? site.issuesUrl : editUrl(entry.filePath)
  const afterBody = entry.widget === 'draft' ? draftBuilder() : ''
  const asideHelp =
    entry.slug === 'contribute'
      ? `<div class="aside-help"><p class="aside-help-title">更喜欢直接改文件？</p><p>在 GitHub 仓库的 <code>content/</code> 目录下新建 Markdown，提交 Pull Request 即可；维护者会检查格式并合并。</p><a class="text-link" href="${site.repoUrl}" target="_blank" rel="noopener noreferrer">打开 GitHub 仓库 ${icon('arrowUpRight', '', 15)}</a></div>`
      : `<div class="aside-help"><p class="aside-help-title">这一页也可以修订</p><p>发现错别字、过时的说明，或者想补充一条馆规？欢迎直接提交修改。</p><a class="text-link" href="${editUrl(entry.filePath)}" target="_blank" rel="noopener noreferrer">修订此页 ${icon('arrowUpRight', '', 15)}</a></div>`

  const content = `
  <div class="page-shell article-page doc-page">
    <div class="wrap">
      <div class="article-container">
        ${breadcrumbs([{ label: '首页', href: url('/') }], entry.title)}
        ${articleTabs(entry)}
        <div class="article-grid">
          <header class="article-head">
            <div class="article-kicker">
              <span class="kicker">${esc(entry.kicker || '本站')}</span>
              ${entry.slug !== 'preface' ? statusBadge('持续修订', 'neutral') : ''}
            </div>
            <h1 class="article-title">${esc(entry.title)}</h1>
            ${entry.subtitle ? `<p class="article-deck">${esc(entry.subtitle)}</p>` : ''}
            <div class="article-meta">
              <span>${icon('clock', '', 14)} 最后修订 ${esc(entry.updatedLabel)}</span>
              <span>${icon('edit', '', 14)} ${esc(entry.author)}</span>
              <span>${icon('eye', '', 14)} 约 ${entry.minutes} 分钟</span>
            </div>
          </header>
          <aside class="article-aside">
            ${infobox(entry)}
            ${tocBlock(entry.toc)}
            ${asideHelp}
          </aside>
          <div class="article-body prose">${entry.html}${afterBody}</div>
          <footer class="article-foot">
            <div class="article-edit-cta">
              <div>
                <p class="kicker">${esc(cta.kicker)}</p>
                <h2>${esc(cta.title)}</h2>
                <p>${esc(cta.text)}</p>
              </div>
              <div class="article-edit-actions">
                <a class="btn btn-primary" href="${primaryHref}"${cta.primary.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${icon('arrowRight', '', 17)} ${esc(cta.primary.label)}</a>
                <a class="btn btn-ghost" href="${secondaryHref}"${cta.secondary.external ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(cta.secondary.label)}</a>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  </div>
  ${
    entry.widget === 'draft'
      ? `<div class="wrap article-container-wide">${wantedBlock({
          type: 'all',
          id: 'wanted',
          heading: '待撰条目 · 挑一个认领',
          intro: '这些题目还没有人写。点「认领这一条」，草稿生成器会自动选好类型并填上标题；你也可以完全另起一题。',
        })}</div>`
      : ''
  }`

  return layout({
    title: entry.title,
    description: entry.summary,
    canonicalPath: entry.urlPath,
    activeNav: DOC_NAV_BY_SLUG[entry.slug] || '',
    bodyClass: `article-body-page doc-page page-${entry.slug}`,
    content,
  })
}

export function notFoundPage() {
  const content = `
  <section class="not-found-page">
    <div class="wrap not-found-inner">
      <p class="not-found-code" aria-hidden="true">404</p>
      <p class="kicker">馆藏未找到 · LOST IN ARCHIVE</p>
      <h1 class="not-found-title">这一页，大概被谁夹进了练习册。</h1>
      <p class="not-found-lead">你要找的条目不存在、还没有被写出来，或者已经改了名字。可以搜一搜馆藏，或者回到入口重新逛。</p>
      <div class="not-found-actions">
        <button type="button" class="btn btn-primary btn-lg" data-search-open>${icon('search', '', 18)} 搜一搜馆藏</button>
        <a class="btn btn-ghost btn-lg" href="${url('/')}">回到首页</a>
        <a class="btn btn-ghost btn-lg" href="${url('/index/')}">浏览全部条目</a>
      </div>
      <div class="not-found-links">
        <span>或者去看看：</span>
        <a href="${url('/events/')}">重大活动</a>
        <a href="${url('/artifacts/')}">文物手记</a>
        <a href="${url('/contribute/')}">参与编写</a>
      </div>
    </div>
  </section>`

  return layout({
    title: '页面未找到',
    description: '404 · 这一页大概被谁夹进了练习册。',
    canonicalPath: '/404.html',
    noindex: true,
    activeNav: '',
    bodyClass: 'not-found-body',
    content,
  })
}

export function registerEntries(entries, pages) {
  setLayoutEntries([...entries, ...pages])
}
