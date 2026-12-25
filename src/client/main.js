const html = document.documentElement
const $ = (selector, root = document) => root.querySelector(selector)
const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector))

const base = html.dataset.base || '/'
let siteData = {
  base,
  searchIndex: `${base}search-index.json`,
  randomEntries: [],
  email: 'a67@totoqwq.eu.org',
  issuesUrl: 'https://github.com/TotoQWQ/A67Wiki/issues',
}
try {
  const raw = $('#site-data')?.textContent
  if (raw) siteData = { ...siteData, ...JSON.parse(raw) }
} catch {
  /* keep defaults */
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[ch])
}

/* ---------------- theme ---------------- */

function syncTheme() {
  const dark = html.dataset.theme === 'dark'
  const meta = $('#theme-color-meta')
  if (meta) meta.setAttribute('content', dark ? '#101817' : '#f4efe4')
  $$('[data-theme-toggle]').forEach((btn) => {
    btn.setAttribute('aria-label', dark ? '切换到浅色主题' : '切换到深色主题')
    btn.setAttribute('title', dark ? '切换到浅色主题' : '切换到深色主题')
  })
}

syncTheme()

$$('[data-theme-toggle]').forEach((btn) => {
  btn.addEventListener('click', () => {
    html.dataset.theme = html.dataset.theme === 'dark' ? 'light' : 'dark'
    try {
      localStorage.setItem('a67-theme', html.dataset.theme)
    } catch {
      /* ignore */
    }
    syncTheme()
  })
})

/* ---------------- random entry ---------------- */

$$('[data-random-entry]').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault()
    const entries = (siteData.randomEntries || []).filter((entry) => entry.href !== location.pathname)
    if (!entries.length) {
      location.href = base
      return
    }
    const pick = entries[Math.floor(Math.random() * entries.length)]
    location.href = pick.href
  })
})

/* ---------------- filters ---------------- */

$$('[data-filter-root]').forEach((root) => {
  const buttons = $$('[data-filter]', root)
  const items = $$('[data-filter-item]', root)
  const countEl = $('[data-filter-count]', root)
  const emptyEl = $('[data-filter-empty]', root)
  if (!buttons.length || !items.length) return

  function applyFilter(value) {
    let visible = 0
    items.forEach((item) => {
      const show = value === 'all' || item.dataset.filterValue === value
      item.hidden = !show
      if (show) visible += 1
    })
    buttons.forEach((btn) => {
      const active = btn.dataset.filter === value
      btn.classList.toggle('is-active', active)
      btn.setAttribute('aria-pressed', String(active))
    })
    if (countEl) {
      const total = Number(countEl.dataset.countTotal || items.length)
      const unit = countEl.dataset.countUnit || '条'
      countEl.textContent = value === 'all' ? `共 ${total} ${unit}` : `显示 ${visible} / ${total} ${unit}`
    }
    if (emptyEl) emptyEl.hidden = visible > 0
  }

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => applyFilter(btn.dataset.filter || 'all'))
  })
})

/* ---------------- table of contents scroll spy ---------------- */

function initToc() {
  const links = $$('[data-toc-target]')
  if (!links.length) return
  const linkGroups = new Map()
  links.forEach((link) => {
    const id = link.dataset.tocTarget
    if (!linkGroups.has(id)) linkGroups.set(id, [])
    linkGroups.get(id).push(link)
  })
  const headings = Array.from(linkGroups.keys())
    .map((id) => document.getElementById(id))
    .filter(Boolean)
  if (!headings.length) return

  let activeId = ''
  function setActive(id) {
    if (id === activeId) return
    activeId = id
    linkGroups.forEach((group, key) => {
      group.forEach((link) => link.classList.toggle('is-active', key === id))
    })
  }

  let ticking = false
  function update() {
    let current = ''
    for (const heading of headings) {
      if (heading.getBoundingClientRect().top <= 140) current = heading.id
      else break
    }
    setActive(current)
    ticking = false
  }

  window.addEventListener(
    'scroll',
    () => {
      if (ticking) return
      ticking = true
      requestAnimationFrame(update)
    },
    { passive: true },
  )
  window.addEventListener('resize', update, { passive: true })
  update()

  $$('.toc-mobile a').forEach((link) => {
    link.addEventListener('click', () => {
      const details = link.closest('details')
      if (details) details.open = false
    })
  })
}

initToc()

/* ---------------- search ---------------- */

function initSearch() {
  const modal = $('#search-modal')
  const input = $('#search-input')
  const resultsEl = $('#search-results')
  const metaEl = $('#search-meta')
  const emptyEl = $('#search-empty')
  if (!modal || !input || !resultsEl) return

  let index = null
  let loadPromise = null
  let modalOpen = false
  let lastFocused = null
  let currentResults = []
  let activeIndex = -1
  let debounceTimer = 0

  function loadIndex() {
    if (index) return Promise.resolve(index)
    if (!loadPromise) {
      loadPromise = fetch(siteData.searchIndex, { cache: 'force-cache' })
        .then((response) => {
          if (!response.ok) throw new Error(`HTTP ${response.status}`)
          return response.json()
        })
        .then((data) => {
          index = Array.isArray(data) ? data : []
          return index
        })
        .catch((error) => {
          loadPromise = null
          throw error
        })
    }
    return loadPromise
  }

  function escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
  }

  function highlight(text, terms) {
    const raw = String(text || '')
    const cleanTerms = terms.filter(Boolean).map(escapeRegExp)
    if (!cleanTerms.length) return escapeHtml(raw)
    try {
      const regex = new RegExp(`(${cleanTerms.join('|')})`, 'gi')
      return raw
        .split(regex)
        .map((part, idx) => (idx % 2 === 1 ? `<mark>${escapeHtml(part)}</mark>` : escapeHtml(part)))
        .join('')
    } catch {
      return escapeHtml(raw)
    }
  }

  function makeSnippet(doc, terms) {
    const body = doc.body || ''
    const lower = body.toLowerCase()
    let first = -1
    for (const term of terms) {
      const found = lower.indexOf(term)
      if (found !== -1 && (first === -1 || found < first)) first = found
    }
    if (first === -1) return doc.summary || doc.subtitle || ''
    const start = Math.max(0, first - 34)
    const end = Math.min(body.length, first + 86)
    return `${start > 0 ? '…' : ''}${body.slice(start, end)}${end < body.length ? '…' : ''}`
  }

  function updateActiveResult() {
    $$('.search-result', resultsEl).forEach((item, idx) => {
      const on = idx === activeIndex
      item.classList.toggle('is-active', on)
      item.setAttribute('aria-selected', String(on))
      if (on) item.scrollIntoView({ block: 'nearest' })
    })
  }

  function renderResults(rawQuery) {
    const query = rawQuery.trim()
    if (!query) {
      currentResults = []
      activeIndex = -1
      resultsEl.innerHTML = ''
      emptyEl.hidden = true
      metaEl.textContent = '输入关键词，搜索条目、文物与活动'
      return
    }
    if (!index) {
      metaEl.textContent = '正在载入馆藏索引…'
      return
    }

    const terms = query
      .toLowerCase()
      .split(/\s+/)
      .filter(Boolean)
    const scored = []

    for (const doc of index) {
      const title = String(doc.title || '').toLowerCase()
      const subtitle = `${doc.subtitle || ''} ${doc.summary || ''}`.toLowerCase()
      const keywords = [...(doc.tags || []), ...(doc.aliases || [])].join(' ').toLowerCase()
      const catalog = String(doc.catalog || '').toLowerCase()
      const body = String(doc.body || '').toLowerCase()
      let score = 0
      let matchedAll = true

      for (const term of terms) {
        let termScore = 0
        if (title === term) termScore += 160
        else if (title.startsWith(term)) termScore += 110
        else if (title.includes(term)) termScore += 82
        if (catalog && catalog.includes(term)) termScore += 60
        if (keywords.includes(term)) termScore += 46
        if (subtitle.includes(term)) termScore += 30
        if (body.includes(term)) termScore += 12
        if (!termScore) {
          matchedAll = false
          break
        }
        score += termScore
      }
      if (!matchedAll) continue
      score += doc.categoryKey === 'page' ? -8 : 4
      scored.push({ doc, score })
    }

    scored.sort((a, b) => b.score - a.score || String(b.doc.date || '').localeCompare(String(a.doc.date || '')))
    currentResults = scored.slice(0, 24).map((item) => item.doc)
    activeIndex = currentResults.length ? 0 : -1

    if (!currentResults.length) {
      resultsEl.innerHTML = ''
      emptyEl.hidden = false
      metaEl.textContent = `没有找到与「${query}」相关的条目`
      return
    }

    emptyEl.hidden = true
    metaEl.textContent = `找到 ${currentResults.length} 条相关馆藏 · ↑↓ 选择 · Enter 打开`
    resultsEl.innerHTML = currentResults
      .map((doc, idx) => {
        const meta = [doc.category, doc.catalog, doc.date].filter(Boolean).join(' · ')
        return `<li class="search-result${idx === activeIndex ? ' is-active' : ''}" role="option" aria-selected="${idx === activeIndex}">
          <a href="${escapeHtml(doc.href)}" data-search-link="${idx}">
            <span class="search-result-top"><span class="search-result-cat">${escapeHtml(meta)}</span></span>
            <span class="search-result-title">${highlight(doc.title, terms)}</span>
            <span class="search-result-excerpt">${highlight(makeSnippet(doc, terms), terms)}</span>
          </a>
        </li>`
      })
      .join('')
    updateActiveResult()
  }

  function openSearch(prefill) {
    if (modalOpen) {
      input.focus()
      if (typeof prefill === 'string') {
        input.value = prefill
        renderResults(prefill)
      }
      return
    }
    lastFocused = document.activeElement
    modalOpen = true
    modal.hidden = false
    document.body.classList.add('search-open')
    input.value = typeof prefill === 'string' ? prefill : ''
    requestAnimationFrame(() => {
      input.focus()
      input.select()
    })
    renderResults(input.value)
    if (!index) {
      loadIndex()
        .then(() => {
          if (modalOpen) renderResults(input.value)
        })
        .catch(() => {
          if (modalOpen) {
            metaEl.textContent = '搜索索引加载失败，请刷新页面重试，或前往「条目索引」。'
            emptyEl.hidden = true
          }
        })
    }
  }

  function closeSearch() {
    if (!modalOpen) return
    modalOpen = false
    modal.hidden = true
    document.body.classList.remove('search-open')
    activeIndex = -1
    if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus()
  }

  $$('[data-search-open]').forEach((trigger) => {
    trigger.addEventListener('click', () => openSearch())
  })
  $$('[data-search-close]').forEach((trigger) => {
    trigger.addEventListener('click', closeSearch)
  })

  input.addEventListener('input', () => {
    window.clearTimeout(debounceTimer)
    debounceTimer = window.setTimeout(() => renderResults(input.value), 70)
  })

  input.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault()
      if (currentResults.length) {
        activeIndex = (activeIndex + 1) % currentResults.length
        updateActiveResult()
      }
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      if (currentResults.length) {
        activeIndex = (activeIndex - 1 + currentResults.length) % currentResults.length
        updateActiveResult()
      }
    } else if (event.key === 'Enter') {
      if (activeIndex >= 0 && currentResults[activeIndex]) {
        event.preventDefault()
        location.href = currentResults[activeIndex].href
      }
    } else if (event.key === 'Escape') {
      event.preventDefault()
      closeSearch()
    }
  })

  modal.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return
    const focusables = $$('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])', modal).filter(
      (el) => el.offsetParent !== null,
    )
    if (!focusables.length) return
    const first = focusables[0]
    const last = focusables[focusables.length - 1]
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault()
      last.focus()
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault()
      first.focus()
    }
  })

  $$('[data-search-query]').forEach((chip) => {
    chip.addEventListener('click', () => {
      input.value = chip.dataset.searchQuery || ''
      renderResults(input.value)
      input.focus()
    })
  })

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && modalOpen) {
      closeSearch()
      return
    }
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault()
      openSearch()
      return
    }
    const target = event.target
    const editable =
      target instanceof HTMLElement &&
      (target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName))
    if (event.key === '/' && !modalOpen && !editable && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault()
      openSearch()
    }
  })
}

initSearch()

/* ---------------- draft builder ---------------- */

function initDraftBuilder() {
  const form = $('#draft-form')
  if (!form) return

  const tabs = $$('[data-draft-type]')
  const artifactFields = $('[data-draft-fields="artifact"]')
  const eventFields = $('[data-draft-fields="event"]')
  const outputWrap = $('#draft-output-wrap')
  const outputEl = $('#draft-output')
  const filenameEl = $('#draft-filename')
  const statusEl = $('#draft-status')
  const copyBtn = $('#draft-copy')
  const downloadBtn = $('#draft-download')
  const emailLink = $('#draft-email')
  const issueLink = $('#draft-issue')

  let draftType = 'artifact'
  let currentDraft = null

  function setStatus(message, isError = false) {
    if (!statusEl) return
    statusEl.textContent = message
    statusEl.classList.toggle('is-error', isError)
  }

  function clearDraft() {
    currentDraft = null
    if (outputWrap) outputWrap.hidden = true
    if (outputEl) outputEl.textContent = ''
  }

  function setDraftType(type) {
    draftType = type === 'event' ? 'event' : 'artifact'
    tabs.forEach((tab) => {
      const active = tab.dataset.draftType === draftType
      tab.classList.toggle('is-active', active)
      tab.setAttribute('aria-selected', String(active))
    })
    if (artifactFields) artifactFields.hidden = draftType !== 'artifact'
    if (eventFields) eventFields.hidden = draftType !== 'event'
    clearDraft()
    setStatus('')
  }

  tabs.forEach((tab) => {
    tab.addEventListener('click', () => setDraftType(tab.dataset.draftType))
  })

  function todayISO() {
    const now = new Date()
    const pad = (n) => String(n).padStart(2, '0')
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  }

  function yamlString(value) {
    return JSON.stringify(String(value ?? '').trim())
  }

  function splitTags(raw) {
    return String(raw || '')
      .split(/[,，、;；]+/)
      .map((tag) => tag.trim().replace(/^#/, ''))
      .filter(Boolean)
      .slice(0, 8)
  }

  function slugPart(value, fallback = 'draft') {
    const slug = String(value || '')
      .toLowerCase()
      .normalize('NFKC')
      .replace(/[^\p{L}\p{N}]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40)
    return slug || fallback
  }

  function asciiSlug(value) {
    return String(value || '')
      .toLowerCase()
      .normalize('NFKC')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48)
  }

  function parseDateLabel(raw) {
    const match = /(\d{4})\D{0,2}(\d{1,2})(?:\D{0,2}(\d{1,2}))?/.exec(String(raw || '').trim())
    if (!match) return null
    const [, year, month, day] = match
    return `${year}-${month.padStart(2, '0')}${day ? `-${day.padStart(2, '0')}` : ''}`
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text)
        return true
      }
    } catch {
      /* fall through */
    }
    try {
      const area = document.createElement('textarea')
      area.value = text
      area.setAttribute('readonly', '')
      area.style.position = 'fixed'
      area.style.top = '-1000px'
      area.style.opacity = '0'
      document.body.appendChild(area)
      area.select()
      const ok = document.execCommand('copy')
      area.remove()
      return ok
    } catch {
      return false
    }
  }

  function buildDraft() {
    const data = Object.fromEntries(new FormData(form).entries())
    const title = String(data.title || '').trim()
    const body = String(data.body || '').trim()
    if (!title) {
      setStatus('请先填一个标题，哪怕只是「一张饭卡」。', true)
      const field = $('#draft-title-input')
      field?.focus()
      field?.setAttribute('aria-invalid', 'true')
      return null
    }
    $('#draft-title-input')?.removeAttribute('aria-invalid')
    if (!body) {
      setStatus('正文还空着。写一句也行，记不清就写“待考”。', true)
      const field = $('#draft-body-input')
      field?.focus()
      field?.setAttribute('aria-invalid', 'true')
      return null
    }
    $('#draft-body-input')?.removeAttribute('aria-invalid')

    const author = String(data.author || '').trim() || '佚名'
    const summaryInput = String(data.summary || '').trim()
    const summary = summaryInput || body.replace(/\s+/g, ' ').slice(0, 80)
    const tags = splitTags(data.tags)
    const today = todayISO()
    const lines = ['---']
    const add = (key, value) => {
      if (value !== undefined && value !== null && String(value).trim() !== '') {
        lines.push(`${key}: ${yamlString(value)}`)
      }
    }

    let filename = ''
    let path = ''
    const titleSlug = slugPart(title)
    const slug = asciiSlug(data.slug) || (/^[a-z0-9-]+$/.test(titleSlug) && titleSlug !== 'draft' ? titleSlug : `${draftType}-${today.replace(/-/g, '')}`)
    if (draftType === 'artifact') {
      const catalog = String(data.catalog || '').trim()
      const status = data.artifactStatus === '征集线索' ? '征集线索' : '馆藏手记'
      add('title', title)
      add('catalog', catalog)
      add('summary', summary)
      add('era', data.era || '待考')
      add('foundAt', data.foundAt || '待考')
      add('material', data.material || '待考')
      add('collection', data.collection || '待考')
      add('status', status)
      add('statusTone', 'archive')
      add('date', today)
      add('updated', today)
      add('author', author)
      add('changeNote', '在线草稿投稿，待整理入馆')
      lines.push(`tags: ${JSON.stringify(tags.length ? tags : ['文物手记', '投稿'])}`)
      const catalogPart = catalog ? `${catalog.toLowerCase().replace(/[^a-z0-9-]/g, '')}-` : ''
      filename = `${catalogPart || ''}${slug}.md`
      path = `content/artifacts/${filename}`
    } else {
      const dateLabelInput = String(data.dateLabel || '').trim()
      const parsed = parseDateLabel(dateLabelInput)
      const date = parsed || today
      const dateLabel = dateLabelInput || date.replace(/-/g, '.')
      const term = String(data.term || '高三上')
      add('title', title)
      add('subtitle', `${dateLabel} · ${term} · 投稿条目`)
      add('summary', summary)
      add('date', date)
      add('dateLabel', dateLabel)
      add('term', term)
      add('venue', data.venue || '待考')
      add('organizer', data.organizer || '待考')
      add('participants', data.participants || '待考')
      add('status', '新投稿')
      add('statusTone', 'draft')
      add('updated', today)
      add('author', author)
      add('changeNote', '在线草稿投稿，待整理入馆')
      lines.push(`tags: ${JSON.stringify(tags.length ? tags : ['重大活动', '投稿'])}`)
      filename = `${slug}.md`
      path = `content/events/${filename}`
    }

    lines.push('---', '', body, '')
    const markdown = lines.join('\n')
    return { markdown, filename, path, type: draftType, title, author, summary, dateLabel: today }
  }

  function makeEmailHref(draft) {
    const typeTag = draft.type === 'artifact' ? '文物' : '活动'
    const subject = `[${typeTag}] ${draft.title}`
    const intro = `投稿类型：${draft.type === 'artifact' ? '文物手记' : '重大活动'}\n署名：${draft.author}（请注明是否同意公开）\n\n`
    const body =
      draft.markdown.length <= 1500
        ? `${intro}${draft.markdown}\n\n图片附件：请确认拍摄者与画面中人物同意公开。`
        : `${intro}（草稿较长，完整内容已复制到剪贴板，请在此粘贴；或下载 .md 作为附件发送。）\n\n标题：${draft.title}\n摘要：${draft.summary}\n\n图片附件：请确认拍摄者与画面中人物同意公开。`
    return `mailto:${siteData.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`
  }

  function makeIssueHref(draft) {
    const typeTag = draft.type === 'artifact' ? '文物' : '活动'
    const intro = `投稿类型：${draft.type === 'artifact' ? '文物手记' : '重大活动'}\n署名：${draft.author}（请注明是否同意公开）\n\n`
    let body = `## 投稿草稿\n\n${intro}\`\`\`markdown\n${draft.markdown}\n\`\`\`\n\n（请附上照片，并注明拍摄者与画面中人物是否同意公开。）`
    if (encodeURIComponent(body).length > 6000) {
      body = `## 投稿草稿\n\n${intro}（草稿较长，完整内容已复制到剪贴板，请粘贴在此；也可以从网页下载 .md 作为附件。）\n\n标题：${draft.title}\n摘要：${draft.summary}`
    }
    return `${siteData.issuesUrl}/new?title=${encodeURIComponent(`[投稿] ${typeTag}｜${draft.title}`)}&body=${encodeURIComponent(body)}`
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault()
    const draft = buildDraft()
    if (!draft) return
    currentDraft = draft
    if (outputEl) outputEl.textContent = draft.markdown
    if (filenameEl) filenameEl.textContent = draft.path
    if (emailLink) emailLink.href = makeEmailHref(draft)
    if (issueLink) issueLink.href = makeIssueHref(draft)
    if (outputWrap) {
      outputWrap.hidden = false
      outputWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
    }
    setStatus('草稿已生成。可以复制、下载，或直接发邮件 / 提交 Issue。')
  })

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      if (!currentDraft) return
      const ok = await copyText(currentDraft.markdown)
      setStatus(ok ? '已复制到剪贴板。' : '复制失败，请手动选中下方文本框复制。', !ok)
    })
  }

  if (downloadBtn) {
    downloadBtn.addEventListener('click', () => {
      if (!currentDraft) return
      const blob = new Blob([currentDraft.markdown], { type: 'text/markdown;charset=utf-8' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = currentDraft.filename
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.setTimeout(() => URL.revokeObjectURL(url), 1000)
      setStatus(`已下载 ${currentDraft.filename}。`)
    })
  }

  if (emailLink) {
    emailLink.addEventListener('click', async (event) => {
      if (!currentDraft) return
      event.preventDefault()
      const ok = await copyText(currentDraft.markdown)
      emailLink.href = makeEmailHref(currentDraft)
      setStatus(
        ok
          ? '草稿已复制，正在打开邮件客户端。正文较短时会自动带上草稿；较长时请粘贴剪贴板内容。'
          : '正在打开邮件客户端。若草稿较长，请手动复制下方文本框内容。',
        !ok,
      )
      window.location.href = emailLink.href
    })
  }

  if (issueLink) {
    issueLink.addEventListener('click', async () => {
      if (!currentDraft) return
      const ok = await copyText(currentDraft.markdown)
      setStatus(ok ? '草稿已复制，正在打开 GitHub Issue。' : '正在打开 GitHub Issue；草稿较长时请手动复制。', !ok)
    })
  }

  const params = new URLSearchParams(location.search)
  const requestedType = params.get('type')
  if (requestedType === 'event' || requestedType === 'artifact') setDraftType(requestedType)
  const requestedTitle = params.get('title')
  if (requestedTitle) {
    const field = $('#draft-title-input')
    if (field) field.value = requestedTitle
  }
}

initDraftBuilder()
