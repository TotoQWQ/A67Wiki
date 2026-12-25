export const site = {
  name: 'A6·A7 维基',
  fullName: '浙鳌中学 2026 届 A6 · A7 班班级维基',
  shortName: 'A67 Wiki',
  tagline: '把三年，存进一座小博物馆。',
  description:
    '浙鳌中学 2026 届 A6、A7 班的共同记忆档案馆：记录一起经历过的重大活动，也为一件件旧物写下文物手记。',
  url: 'https://a67.totoqwq.eu.org',
  domain: 'a67.totoqwq.eu.org',
  repo: 'TotoQWQ/A67Wiki',
  repoUrl: 'https://github.com/TotoQWQ/A67Wiki',
  issuesUrl: 'https://github.com/TotoQWQ/A67Wiki/issues',
  email: 'a67@totoqwq.eu.org',
  mailto: 'mailto:a67@totoqwq.eu.org',
  branch: 'main',
  launchDate: '2026-12-25',
  launchLabel: '2026.12.25',
  license: 'CC BY-NC-SA 4.0',
  locale: 'zh-CN',
  author: 'A6·A7 维基编写组',
  school: '平阳县浙鳌高级中学',
  cohort: '2026 届',
  classes: ['A6', 'A7'],
}

const rawBase = process.env.SITE_BASE || '/'
export const base = rawBase === '/' ? '/' : `/${rawBase.replace(/^\/+|\/+$/g, '')}/`

export function url(path = '') {
  if (!path) return base
  const value = String(path)
  if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(value)) return value
  return base + value.replace(/^\/+/, '')
}

export function asset(path = '') {
  return url(`assets/${String(path).replace(/^\/+/, '')}`)
}

export function absoluteUrl(path = '') {
  return site.url.replace(/\/+$/, '') + url(path)
}

export function editUrl(sourcePath) {
  return `${site.repoUrl}/edit/${site.branch}/${sourcePath}`
}

export function historyUrl(sourcePath) {
  return `${site.repoUrl}/commits/${site.branch}/${sourcePath}`
}

export function newFileUrl(dir) {
  return `${site.repoUrl}/new/${site.branch}/content/${dir}`
}

export const nav = [
  { key: 'home', label: '首页', href: '/' },
  { key: 'events', label: '重大活动', href: '/events/' },
  { key: 'artifacts', label: '文物手记', href: '/artifacts/' },
  { key: 'timeline', label: '编年史', href: '/timeline/' },
  { key: 'classes', label: '班级档案', href: '/classes/' },
  { key: 'about', label: '关于本站', href: '/about/' },
  { key: 'contribute', label: '参与编写', href: '/contribute/', cta: true },
]

export const TERM_ORDER = ['高一上', '高一下', '高二上', '高二下', '高三上', '高三下']

export const TERMS = {
  高一上: { grade: '高一', span: '2023.09 — 2024.01' },
  高一下: { grade: '高一', span: '2024.02 — 2024.07' },
  高二上: { grade: '高二', span: '2024.09 — 2025.01' },
  高二下: { grade: '高二', span: '2025.02 — 2025.07' },
  高三上: { grade: '高三', span: '2025.09 — 2026.01' },
  高三下: { grade: '高三', span: '2026.02 — 2026.06' },
}

export const GRADES = [
  {
    key: '高一',
    index: '01',
    years: '2023 — 2024',
    title: '高一 · 推门而入',
    blurb: '新校服、新同桌、第一次觉得食堂很远，也第一次发现晚自习的窗外很好看。',
  },
  {
    key: '高二',
    index: '02',
    years: '2024 — 2025',
    title: '高二 · 看上去很长的一年',
    blurb: '选科、学考、熟悉了的走廊。后来才知道，这是三年里最从容的一段。',
  },
  {
    key: '高三',
    index: '03',
    years: '2025 — 2026',
    title: '高三 · 倒计时开始',
    blurb: '成人礼、首考、百日、六月。日子被折成一格一格，又被我们一格一格走完。',
  },
]

export const EXHIBITION_OPEN = '2026-12-25'

export const siteMilestones = [
  {
    date: '2026-12-25',
    dateLabel: '2026.12.25',
    title: 'A6·A7 维基开馆',
    summary: '毕业半年后，这座小博物馆上线。第一批条目是开馆初稿，等待 A6、A7 的同学带着真实记忆进来校准。',
    tag: '站史',
    kind: 'milestone',
    href: '/preface/',
  },
]

export const wanted = [
  {
    id: 'spring-outing',
    type: 'event',
    title: '春游、远足与研学',
    term: '待考',
    prompt: '走过哪条路，和谁并肩？带了什么零食，又带回了什么不该带回来的东西？',
  },
  {
    id: 'subject-choice',
    type: 'event',
    title: '选科、学考与高二的岔路口',
    term: '高二上',
    prompt: '选了哪三门？学考前一晚背了什么？走班或分班之后，教室里的座位怎么换了？',
  },
  {
    id: 'graduation-day',
    type: 'event',
    title: '毕业典礼、毕业照与最后一课',
    term: '高三下',
    prompt: '快门按下的那一秒，谁在笑，谁没看镜头？最后一节课老师有没有拖堂？散伙饭吃了什么，谁先哭的？',
  },
  {
    id: 'class-culture',
    type: 'event',
    title: '班歌、班训与班主任语录',
    term: '待考',
    prompt: '你们班有什么只有本班人才懂的梗？班主任最常说的那句话是什么？有没有一首唱不齐但每次都唱的歌？',
  },
  {
    id: 'clubs-and-festivals',
    type: 'event',
    title: '社团、选修课与校园节日',
    term: '待考',
    prompt: '社团招新、校园吉尼斯、读书节、英语周……哪一场活动让你觉得“高中不只有试卷”？',
  },
  {
    id: 'evening-study',
    type: 'event',
    title: '晚自习与课间十分钟',
    term: '待考',
    prompt: '晚自习窗外是什么声音？课间十分钟够不够从三楼跑到小卖部再跑回来？那些看起来最普通的日子，往往最难补写。',
  },
  {
    id: 'class-badge',
    type: 'artifact',
    title: '班徽手稿',
    prompt: '班徽是谁画的？草图改过几版？上面的每一个元素，分别代表什么只有你们知道的暗号？',
  },
  {
    id: 'mistake-book',
    type: 'artifact',
    title: '错题本与试卷山',
    prompt: '封面写了什么狠话？哪种颜色的笔用得最快？哪道题抄了三遍还是错？',
  },
  {
    id: 'empty-pen',
    type: 'artifact',
    title: '写空的笔芯',
    prompt: '攒过一抽屉空笔芯吗？有没有人把用完的笔芯排成一行，像某种无声的勋章？',
  },
  {
    id: 'desk-marks',
    type: 'artifact',
    title: '课桌上的刻痕与便利贴',
    prompt: '桌角写了什么公式或名字？那张贴了整整一学期的便利贴，最后舍得撕下来了吗？',
  },
  {
    id: 'graduation-book',
    type: 'artifact',
    title: '毕业纪念册与签名校服',
    prompt: '谁把名字签在了最显眼的地方？写了什么当时看不懂、现在不敢看的祝语？',
  },
  {
    id: 'program-note',
    type: 'artifact',
    title: '元旦汇演的节目单',
    prompt: '节目单是谁排版打印的？上面有没有老师临时加的节目、被划掉的串场词和后台的咖啡渍？',
  },
]

export const searchSuggestionChips = ['成人礼', '校运会', '首考', '空展柜', 'A6 班', 'A7 班', '班服']
