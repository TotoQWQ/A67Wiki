export function escapeHtml(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function escapeAttr(value = '') {
  return escapeHtml(value)
}

export function decodeEntities(value = '') {
  const named = {
    amp: '&',
    lt: '<',
    gt: '>',
    quot: '"',
    apos: "'",
    nbsp: ' ',
    hellip: '…',
    mdash: '—',
    ndash: '–',
    middot: '·',
    laquo: '«',
    raquo: '»',
    ldquo: '“',
    rdquo: '”',
    lsquo: '‘',
    rsquo: '’',
  }
  return String(value)
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
      try {
        return String.fromCodePoint(parseInt(hex, 16))
      } catch {
        return ''
      }
    })
    .replace(/&#(\d+);/g, (_, dec) => {
      try {
        return String.fromCodePoint(Number(dec))
      } catch {
        return ''
      }
    })
    .replace(/&([a-z]+);/gi, (match, name) => named[name.toLowerCase()] ?? match)
}

export function stripHtml(html = '') {
  return decodeEntities(
    String(html)
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ')
      .replace(/<[^>]+>/g, ' '),
  )
    .replace(/\s+/g, ' ')
    .trim()
}

export function formatDateDot(value = '') {
  const text = String(value ?? '').trim()
  const match = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?/.exec(text)
  if (!match) return text
  const [, year, month, day] = match
  return day ? `${year}.${month.padStart(2, '0')}.${day.padStart(2, '0')}` : `${year}.${month.padStart(2, '0')}`
}

export function formatDateCN(value = '') {
  const text = String(value ?? '').trim()
  const match = /^(\d{4})-(\d{1,2})(?:-(\d{1,2}))?/.exec(text)
  if (!match) return text
  const [, year, month, day] = match
  return day ? `${year} 年 ${Number(month)} 月 ${Number(day)} 日` : `${year} 年 ${Number(month)} 月`
}

export function estimateReadingMinutes(text = '') {
  const cjk = (String(text).match(/[\u3400-\u9fff]/g) || []).length
  const words = (String(text).replace(/[\u3400-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g) || []).length
  return Math.max(1, Math.round((cjk + words * 1.5) / 420))
}

export function slugify(input = '', fallback = 'entry') {
  const slug = String(input)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/['’"]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, ' ')
    .trim()
    .replace(/[\s-]+/g, '-')
  return slug || fallback
}

export function uniqueBy(items, keyFn) {
  const seen = new Set()
  return items.filter((item) => {
    const key = keyFn(item)
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}
