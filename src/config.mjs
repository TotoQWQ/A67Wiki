export const site = {
  name: 'A6·A7 维基',
  fullName: '浙鳌中学 2029 届 A6 · A7 班班级维基',
  shortName: 'A67 Wiki',
  tagline: '把四年，存进一座小博物馆。',
  description:
    '浙鳌中学 2029 届 A6、A7 班（2026 年入学，提前招 2025—2029）的共同记忆档案馆：记录一起经历过的重大活动，也为一件件旧物写下文物手记。',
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
  cohort: '2029 届',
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
  { key: 'papers', label: '论文', href: '/papers/' },
  { key: 'gallery', label: '图片', href: '/gallery/' },
  { key: 'timeline', label: '编年史', href: '/timeline/' },
  { key: 'classes', label: '班级档案', href: '/classes/' },
  { key: 'teachers', label: '教师', href: '/teachers/' },
  { key: 'about', label: '关于本站', href: '/about/' },
  { key: 'contribute', label: '参与编写', href: '/contribute/', cta: true },
]

export const TERM_ORDER = ['提前招', '高一上', '高一下', '高二上', '高二下', '高三上', '高三下']

export const TERMS = {
  提前招: { grade: '提前招', span: '2025 — 2026' },
  高一上: { grade: '高一', span: '2026.09 — 2027.01' },
  高一下: { grade: '高一', span: '2027.02 — 2027.07' },
  高二上: { grade: '高二', span: '2027.09 — 2028.01' },
  高二下: { grade: '高二', span: '2028.02 — 2028.07' },
  高三上: { grade: '高三', span: '2028.09 — 2029.01' },
  高三下: { grade: '高三', span: '2029.02 — 2029.06' },
}

export const GRADES = [
  {
    key: '提前招',
    index: '00',
    years: '2025 — 2026',
    title: '提前招 · 提前相遇',
    blurb: '因为是提前招班级，我们在正式开学之前就认识了彼此。故事从 2025 年开始，比九月更早。',
  },
  {
    key: '高一',
    index: '01',
    years: '2026 — 2027',
    title: '高一 · 推门而入',
    blurb: '新校服、新同桌、第一次觉得食堂很远，也第一次发现晚自习的窗外很好看。',
  },
  {
    key: '高二',
    index: '02',
    years: '2027 — 2028',
    title: '高二 · 看上去很长的一年',
    blurb: '选科、学考、熟悉了的走廊。后来才知道，这是四年里最从容的一段。',
  },
  {
    key: '高三',
    index: '03',
    years: '2028 — 2029',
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
    summary: '2026 年 12 月，高一上学期末，这座小博物馆开馆。展柜先空着——等 A6、A7 的同学带着真实的记忆与旧物，把第一件展品放进来。',
    tag: '站史',
    kind: 'milestone',
    href: '/preface/',
  },
]

export const wanted = [
  {
    id: 'early-admission',
    type: 'event',
    title: '提前招与第一次见面',
    term: '提前招',
    prompt: '2025 年提前招，你是什么时候知道消息的？第一次走进这所学校、第一次见到未来的同班同学，是什么感觉？',
  },
  {
    id: 'opening-military',
    type: 'event',
    title: '开学日与军训',
    term: '高一上',
    prompt: '报到那天的分班表、第一次走进教室、军训服和教官——哪一个画面你到现在还记得？',
  },
  {
    id: 'new-year-gala',
    type: 'event',
    title: '元旦汇演与班级节目',
    term: '待考',
    prompt: '谁上台了？节目单上有没有被临时划掉的名字？后台和观众席发生了什么？',
  },
  {
    id: 'sports-meet',
    type: 'event',
    title: '校运会与看台',
    term: '待考',
    prompt: '入场式、接力棒、看台上的口号和晒了一整天的太阳。A6、A7 的看台在哪一侧？',
  },
  {
    id: 'adult-ceremony',
    type: 'event',
    title: '成人礼与十八岁那天',
    term: '高三上',
    prompt: '谁穿了不太合身的正装？走过成人门时在想什么？有没有一封没敢当面拆开的信？',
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
    id: 'paper-note',
    type: 'artifact',
    title: '传过四排的纸条',
    prompt: '它被叠成三角形、方块还是千纸鹤？上面写了什么，最后被谁收走了？',
  },
  {
    id: 'meal-card',
    type: 'artifact',
    title: '余额不足的饭卡',
    prompt: '贴满贴纸的那张饭卡，余额最少的时候剩几块几？它陪你排过最长的队是哪一次？',
  },
  {
    id: 'class-uniform',
    type: 'artifact',
    title: '签满名字的班服',
    prompt: '洗不干净的墨迹、签在最显眼处的名字、一直没舍得扔的理由。',
  },
  {
    id: 'mistake-book',
    type: 'artifact',
    title: '错题本与试卷山',
    prompt: '封面写了什么狠话？哪种颜色的笔用得最快？哪道题抄了三遍还是错？',
  },
  {
    id: 'countdown-board',
    type: 'artifact',
    title: '后黑板上的倒计时牌',
    prompt: '翻到“100”那天教室里发生了什么？最后一天是谁翻的最后一页？',
  },
]

export const searchSuggestionChips = ['创刊词', '投稿', '邮件', '开馆', 'A6', 'A7', '隐私']
