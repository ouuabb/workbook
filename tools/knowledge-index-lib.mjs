import { readFile } from 'node:fs/promises'
import path from 'node:path'

export const KNOWLEDGE_INDEX_FILENAME = '知识索引.md'
export const RECITATION_TRACK = 'vue3-recitation'
export const KNOWLEDGE_MIN_BULLETS = 3
export const KNOWLEDGE_MAX_BULLETS = 6
export const KNOWLEDGE_MAX_BULLET_LENGTH = 240

export const KNOWLEDGE_TRACKS = [
  { id: 'vue3-nav', title: 'Vue 3 导航卡' },
  { id: 'vue3-core', title: 'Vue 3 细节卡' },
  { id: 'vue3-recitation', title: 'Vue 3 背诵卡' },
  { id: 'vue-router4', title: 'Vue Router 4' },
  { id: 'pinia', title: 'Pinia' },
  { id: 'vue2-core', title: 'Vue 2 核心' },
  { id: 'vue-router3', title: 'Vue Router 3' },
  { id: 'vuex', title: 'Vuex' },
  { id: 'javascript', title: 'JavaScript 核心' },
]

// 知识索引只允许写正向事实。这里拦截常见的否定说法；技术术语中的“不可变”等不受影响。
export const KNOWLEDGE_NEGATIVE_PHRASES = [
  '不能',
  '不要',
  '无法',
  '禁止',
  '避免',
  '不需要',
  '不应',
  '不得',
  '不再',
  '不支持',
  '不使用',
  '不依赖',
  '不触发',
  '不更新',
  '不生效',
  '不包含',
  '不具备',
  '不参与',
  '不保证',
  '不推荐',
  '未实现',
  '未匹配',
  '未找到',
]

export function getExerciseRelativeDir(entry) {
  return ['tracks', entry.track, 'stages', entry.stage, entry.slug].join('/')
}

export function getKnowledgeIndexPath(repoRoot, entry) {
  return path.join(repoRoot, 'tracks', entry.track, 'stages', entry.stage, entry.dir || entry.slug, KNOWLEDGE_INDEX_FILENAME)
}

export function getKnowledgeIndexTitle(entry) {
  return `# ${entry.cardNumber} ${entry.cardTitle}`
}

export function parseKnowledgeCardBody(body) {
  const blocks = []
  const paragraphs = body
    .split(/\n{2,}/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean)
  for (const paragraph of paragraphs) {
    const lines = paragraph.split('\n').map((line) => line.trimEnd())
    if (lines.every((line) => line.startsWith('- '))) {
      blocks.push({ type: 'list', items: lines.map((line) => line.slice(2).trim()) })
    } else if (lines.every((line) => line.startsWith('>'))) {
      blocks.push({ type: 'quote', lines: lines.map((line) => line.replace(/^>\s?/, '')) })
    } else {
      blocks.push({ type: 'paragraph', lines })
    }
  }
  return blocks
}

export function validateKnowledgeIndexText(entry, text) {
  const errors = []
  const expectedTitle = getKnowledgeIndexTitle(entry)
  const lines = String(text).replace(/\r\n?/g, '\n').split('\n')

  if (lines[0] !== expectedTitle) {
    errors.push(`标题必须是 “${expectedTitle}”`)
  }
  if (lines[1] !== '') {
    errors.push('标题后必须空一行')
  }

  // 背诵卡线的 知识索引 保存线上背诵卡正文，不改写成要点。
  if (entry.track === RECITATION_TRACK) {
    const body = lines.slice(2).join('\n').replace(/\n+$/, '')
    if (body.trim() === '') {
      errors.push('背诵卡正文不能为空')
    }
    return { bullets: [], blocks: parseKnowledgeCardBody(body), errors }
  }

  const bullets = []
  const seen = new Set()
  let bodyStart = 2
  if (lines[1] !== '') bodyStart = 1

  for (let index = bodyStart; index < lines.length; index += 1) {
    const line = lines[index]
    // 允许文件末尾恰好一个换行。
    if (line === '' && index === lines.length - 1) continue
    if (!line.startsWith('- ')) {
      errors.push(`第 ${index + 1} 行只能是 “- ” 开头的要点`)
      continue
    }

    const bullet = line.slice(2)
    if (bullet.trim() === '') {
      errors.push(`第 ${index + 1} 行要点为空`)
      continue
    }
    if (bullet !== bullet.trim()) {
      errors.push(`第 ${index + 1} 行要点首尾有多余空格`)
    }

    bullets.push(bullet)
    if ([...bullet].length > KNOWLEDGE_MAX_BULLET_LENGTH) {
      errors.push(`第 ${index + 1} 行要点超过 ${KNOWLEDGE_MAX_BULLET_LENGTH} 个字符`)
    }
    if (/[?？]/.test(bullet)) {
      errors.push(`第 ${index + 1} 行要点写成了问句`)
    }
    if (bullet.endsWith('：') || bullet.endsWith(':')) {
      errors.push(`第 ${index + 1} 行要点以冒号结尾，结论不完整`)
    }
    if (bullet.startsWith('- ') || bullet.startsWith('>') || bullet.startsWith('#') || bullet.startsWith('|')) {
      errors.push(`第 ${index + 1} 行要点里只能写结论，不要嵌套列表、引用、标题或表格`)
    }
    if (bullet.includes('**') || bullet.includes('__') || bullet.includes('](http') || /https?:\/\//.test(bullet) || bullet.includes('```')) {
      errors.push(`第 ${index + 1} 行要点里不要放加粗、图片、链接或代码块`)
    }
    for (const phrase of KNOWLEDGE_NEGATIVE_PHRASES) {
      if (bullet.includes(phrase)) {
        errors.push(`第 ${index + 1} 行要点含有否定说法 “${phrase}”，请改写成正向事实`)
      }
    }
    if (seen.has(bullet)) {
      errors.push(`第 ${index + 1} 行要点重复`)
    }
    seen.add(bullet)
  }

  if (bullets.length < KNOWLEDGE_MIN_BULLETS) {
    errors.push(`至少写 ${KNOWLEDGE_MIN_BULLETS} 条要点，当前 ${bullets.length} 条`)
  }
  if (bullets.length > KNOWLEDGE_MAX_BULLETS) {
    errors.push(`最多写 ${KNOWLEDGE_MAX_BULLETS} 条要点，当前 ${bullets.length} 条`)
  }

  return { bullets, errors }
}

export async function loadKnowledgeIndexes(repoRoot, manifest, options = {}) {
  const { track, cardNumbers } = options
  const selected = cardNumbers ? new Set(cardNumbers) : null
  const entries = manifest.exercises.filter((entry) => (
    entry.status === 'active'
    && (!track || entry.track === track)
    && (!selected || selected.has(entry.cardNumber))
  ))
  const items = []
  const errors = []

  for (const entry of entries) {
    const file = getKnowledgeIndexPath(repoRoot, entry)
    let text
    try {
      text = await readFile(file, 'utf8')
    } catch (error) {
      if (error && error.code === 'ENOENT') {
        errors.push({ entry, file, messages: ['缺少知识索引.md'] })
        continue
      }
      throw error
    }

    const result = validateKnowledgeIndexText(entry, text)
    if (result.errors.length > 0) {
      errors.push({ entry, file, messages: result.errors })
    }
    items.push({ entry, bullets: result.bullets, blocks: result.blocks ?? [] })
  }

  return { entries, items, errors }
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

export function renderInlineText(value) {
  const parts = String(value).split(/(`[^`]+`)/g)
  return parts.map((part) => {
    if (part.length >= 2 && part.startsWith('`') && part.endsWith('`')) {
      return `<code>${escapeHtml(part.slice(1, -1))}</code>`
    }
    return escapeHtml(part)
  }).join('')
}

export function renderCardBlocks(blocks) {
  return blocks.map((block) => {
    if (block.type === 'list') {
      const items = block.items.map((item) => `          <li>${renderInlineText(item)}</li>`).join('\n')
      return `          <ul class="knowledge-points">\n${items}\n          </ul>`
    }
    if (block.type === 'quote') {
      return `          <blockquote><p>${block.lines.map(renderInlineText).join('<br>')}</p></blockquote>`
    }
    return `          <p>${block.lines.map(renderInlineText).join('<br>')}</p>`
  }).join('\n')
}

export function renderKnowledgePage(manifest, items) {
  const itemsByTrack = new Map(KNOWLEDGE_TRACKS.map((track) => [track.id, []]))
  for (const item of items) {
    const bucket = itemsByTrack.get(item.entry.track)
    if (bucket) bucket.push(item)
  }
  for (const bucket of itemsByTrack.values()) {
    bucket.sort((left, right) => Number(left.entry.order) - Number(right.entry.order))
  }

  const cardBaseUrl = String(manifest.cardBaseUrl || '').replace(/\/+$/, '')
  const total = items.length
  const toc = KNOWLEDGE_TRACKS.map((track) => {
    const count = itemsByTrack.get(track.id).length
    return `<a href="#${track.id}">${escapeHtml(track.title)} <span class="knowledge-toc-count">${count}</span></a>`
  }).join('\n        ')

  const sections = KNOWLEDGE_TRACKS.map((track) => {
    const bucket = itemsByTrack.get(track.id)
    const cards = bucket.map(({ entry, bullets, blocks }) => {
      const cardUrl = `${cardBaseUrl}/${entry.cardRid}`
      const points = bullets.map((bullet) => `            <li>${renderInlineText(bullet)}</li>`).join('\n')
      const body = blocks && blocks.length > 0
        ? `          <div class="knowledge-card-body">\n${renderCardBlocks(blocks)}\n          </div>`
        : `          <ul class="knowledge-points">\n${points}\n          </ul>`
      return `        <article class="knowledge-item">
          <h3 class="knowledge-title"><a href="${escapeHtml(cardUrl)}"><span class="knowledge-number">${escapeHtml(entry.cardNumber)}</span> ${renderInlineText(entry.cardTitle)}</a></h3>
${body}
        </article>`
    }).join('\n')

    return `      <section class="knowledge-track" id="${escapeHtml(track.id)}">
        <div class="knowledge-track-head">
          <h2>${escapeHtml(track.title)}</h2>
          <span class="knowledge-track-count">${bucket.length} 条</span>
        </div>
${cards}
      </section>`
  }).join('\n\n')

  return `<!doctype html>
<html lang="zh-CN">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>知识点索引 · Workbook 单点练习</title>
  <meta name="description" content="Workbook 单点练习的知识点索引：每条练习要掌握的核心结论。">
  <link rel="stylesheet" href="./assets/style.css">
</head>
<body>
  <main class="container knowledge-page">
    <div class="summary-bar">
      <span class="summary-text">九条线 · ${total} 条知识点</span>
      <a class="btn" href="./">练习首页</a>
    </div>

    <h1>知识点索引</h1>
    <p class="lead">每个练习目录里的 <code>知识索引.md</code> 汇总在这里：常规线从线上知识卡提炼核心结论，覆盖概念主干、关键机制和边界；背诵卡线直接保留线上背诵卡正文，方便背诵和复习。</p>

    <nav class="knowledge-toc" aria-label="九条线">
        ${toc}
    </nav>

${sections}

    <footer class="footer">
      <a href="https://github.com/ouuabb/workbook">GitHub 仓库</a>
      <span aria-hidden="true">·</span>
      <a href="${escapeHtml(cardBaseUrl)}">知识卡片</a>
      <span aria-hidden="true">·</span>
      <a href="./">练习首页</a>
    </footer>
  </main>
</body>
</html>
`
}
