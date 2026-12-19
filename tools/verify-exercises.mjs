#!/usr/bin/env node
import { createHash } from 'node:crypto'
import { access, readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifestPath = path.join(repoRoot, 'manifest', 'exercises.json')
const args = process.argv.slice(2)

function getOption(name) {
  const index = args.indexOf(name)
  if (index === -1) return ''
  return args[index + 1] ?? ''
}

const cardsFile = getOption('--cards')
const errors = []
const check = (condition, message) => {
  if (!condition) errors.push(message)
}

const escapeRegExp = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
const toPosix = (value) => value.split(path.sep).join('/')
const cardHash = (name, content) =>
  `sha256:${createHash('sha256').update(`${name}\n${content}`).digest('hex')}`

async function exists(filePath) {
  try {
    await access(filePath)
    return true
  } catch {
    return false
  }
}

async function listCodeFiles(dir) {
  const result = []
  const entries = await readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name === 'dist') continue
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      result.push(...(await listCodeFiles(fullPath)))
    } else if (/\.(?:vue|js|mjs|cjs|ts|tsx|jsx)$/.test(entry.name)) {
      result.push(fullPath)
    }
  }
  return result
}

function extractSection(text, heading) {
  const start = text.indexOf(`## ${heading}`)
  if (start === -1) return null
  const bodyStart = start + `## ${heading}`.length
  const rest = text.slice(bodyStart)
  const lineEnd = rest.indexOf('\n')
  if (lineEnd === -1) return ''
  const afterHeading = rest.slice(lineEnd + 1)
  const nextHeading = afterHeading.search(/^##\s/m)
  return (nextHeading === -1 ? afterHeading : afterHeading.slice(0, nextHeading)).trim()
}

function parseAcceptanceItems(section) {
  if (section === null) return []
  const lines = section.split(/\r?\n/)
  const items = []
  for (let index = 0; index < lines.length; index += 1) {
    const match = lines[index].match(/^- \[([BCU])(\d+)\] (.+)$/)
    if (!match) continue
    let keyPoint = ''
    if (match[1] === 'U') {
      const pointMatch = (lines[index + 1] ?? '').match(/^\s+- 关键点：(.+)$/)
      keyPoint = pointMatch ? pointMatch[1].trim() : ''
    }
    items.push({ kind: match[1], id: match[2], text: match[3].trim(), keyPoint })
  }
  return items
}

async function checkAcceptance(entry, label) {
  const displayDir = entry.dir || entry.slug
  const relative = `acceptance/${entry.track}/${entry.slug}.md`
  const acceptancePath = path.join(repoRoot, relative)
  if (!(await exists(acceptancePath))) {
    errors.push(`${label}：缺少验收单 ${relative}`)
    return
  }
  const text = await readFile(acceptancePath, 'utf8')
  check(text.startsWith(`# 验收单：${entry.slug}\n`), `${label}：验收单标题应为 # 验收单：${entry.slug}`)
  check(
    text.includes(`- 练习：\`${entry.track}/stages/${entry.stage}/${displayDir}\``),
    `${label}：验收单的“练习”路径不正确`,
  )
  check(
    text.includes(`- 知识卡：${entry.cardNumber} ${entry.cardTitle}`),
    `${label}：验收单的“知识卡”与本条清单不一致`,
  )
  check(/- 验收版本：[1-9]\d*/.test(text), `${label}：验收单必须写正整数“验收版本”`)

  const mustSection = extractSection(text, '必过项')
  const understandingSection = extractSection(text, '理解题')
  const skippedSection = extractSection(text, '不检查')
  check(mustSection !== null, `${label}：验收单缺少“## 必过项”`)
  check(understandingSection !== null, `${label}：验收单缺少“## 理解题”`)
  check(skippedSection !== null, `${label}：验收单缺少“## 不检查”`)

  const mustItems = parseAcceptanceItems(mustSection)
  const bItems = mustItems.filter((item) => item.kind === 'B')
  const cItems = mustItems.filter((item) => item.kind === 'C')
  const uItems = parseAcceptanceItems(understandingSection).filter((item) => item.kind === 'U')
  check(bItems.length >= 2, `${label}：验收单至少要有两条 [B] 必过项`)
  check(cItems.length >= 1, `${label}：验收单至少要有 1 条 [C] 约束`)
  check(uItems.length >= 2, `${label}：验收单至少要有两条 [U] 理解题`)

  const ids = new Set()
  for (const item of [...bItems, ...cItems, ...uItems]) {
    check(!ids.has(`${item.kind}${item.id}`), `${label}：验收单编号重复：[${item.kind}${item.id}]`)
    ids.add(`${item.kind}${item.id}`)
    check(item.text.length > 0, `${label}：验收单 [${item.kind}${item.id}] 内容为空`)
  }
  for (const item of uItems) {
    check(item.keyPoint !== '', `${label}：验收单 [U${item.id}] 下一行缺少“关键点：”`)
  }
  const skippedLines = skippedSection === null
    ? []
    : skippedSection.split(/\r?\n/).filter((line) => /^- .+/.test(line))
  check(skippedLines.length >= 1, `${label}：验收单“## 不检查”至少要有一条`)
}

function parseUnderstandingItems(text) {
  const items = []
  for (const line of text.split(/\r?\n/)) {
    const match = line.match(/^- \[U(\d+)\] (.+)$/)
    if (match) items.push({ id: match[1], text: match[2].trim() })
  }
  return items
}

async function checkUnderstanding(entry, exerciseDir, label) {
  const understandingPath = path.join(exerciseDir, '理解题.md')
  if (!(await exists(understandingPath))) return
  const text = await readFile(understandingPath, 'utf8')
  check(/^# 理解题\r?\n/.test(text), `${label}：理解题.md 标题应为 # 理解题`)
  const items = parseUnderstandingItems(text)
  check(items.length >= 2, `${label}：理解题.md 至少要有两条 [U] 理解题`)
  const ids = new Set()
  for (const item of items) {
    check(!ids.has(item.id), `${label}：理解题.md 编号重复：[U${item.id}]`)
    ids.add(item.id)
    check(item.text.length > 0, `${label}：理解题.md [U${item.id}] 内容为空`)
  }
  const acceptancePath = path.join(repoRoot, 'acceptance', entry.track, `${entry.slug}.md`)
  if (!(await exists(acceptancePath))) return
  const acceptance = await readFile(acceptancePath, 'utf8')
  const uItems = parseAcceptanceItems(extractSection(acceptance, '理解题')).filter((item) => item.kind === 'U')
  for (const item of uItems) {
    check(ids.has(item.id), `${label}：理解题.md 缺少验收单中的 [U${item.id}]`)
  }
}

async function listAcceptanceDocs(dir) {
  const result = []
  if (!(await exists(dir))) return result
  const entries = await readdir(dir, { withFileTypes: true })
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      result.push(...(await listAcceptanceDocs(fullPath)))
    } else if (entry.isFile() && entry.name.endsWith('.md')) {
      result.push(fullPath)
    }
  }
  return result
}

async function checkRelativeImports(exerciseDir, label) {
  for (const file of await listCodeFiles(exerciseDir)) {
    const text = await readFile(file, 'utf8')
    const regexes = [
      /\bfrom\s+['"](\.[^'"]+)['"]/g,
      /\bimport\s*\(\s*['"](\.[^'"]+)['"]/g,
    ]
    for (const regex of regexes) {
      for (const match of text.matchAll(regex)) {
        const resolved = path.resolve(path.dirname(file), match[1])
        const relative = path.relative(exerciseDir, resolved)
        if (relative.startsWith('..') || path.isAbsolute(relative)) {
          errors.push(
            `${label}：${path.relative(exerciseDir, file)} 引用了练习目录外的文件 ${match[1]}`,
          )
        }
      }
    }
  }
}

let manifest
try {
  manifest = JSON.parse(await readFile(manifestPath, 'utf8'))
} catch (error) {
  console.error(`读取 manifest/exercises.json 失败：${error.message}`)
  process.exit(1)
}

const requiredTopLevel = ['version', 'cardBaseUrl', 'repoBaseUrl', 'branch', 'exercises']
for (const key of requiredTopLevel) {
  check(key in manifest, `清单缺少字段：${key}`)
}
check(Array.isArray(manifest.exercises), '清单的 exercises 必须是数组')
check(manifest.version === 1, `清单版本必须是 1，当前是 ${manifest.version}`)

const cardBaseUrl = String(manifest.cardBaseUrl ?? '').replace(/\/$/, '')
const repoBaseUrl = String(manifest.repoBaseUrl ?? '').replace(/\/$/, '')
const branch = String(manifest.branch ?? '')

if (!Array.isArray(manifest.exercises)) {
  console.error(errors.join('\n'))
  process.exit(1)
}

let cards = null
if (cardsFile) {
  try {
    const raw = JSON.parse(await readFile(path.resolve(process.cwd(), cardsFile), 'utf8'))
    const list = Array.isArray(raw) ? raw : Array.isArray(raw.resources) ? raw.resources : []
    cards = new Map(list.filter((card) => card && typeof card.rid === 'string').map((card) => [card.rid, card]))
  } catch (error) {
    console.error(`读取卡片快照失败：${error.message}`)
    process.exit(1)
  }
}

const seenRid = new Map()
const seenSlug = new Map()
const activeEntries = []
const activeAcceptanceKeys = new Set()

for (const entry of manifest.exercises) {
  const label = `${entry.cardNumber ?? '?'} ${entry.cardTitle ?? entry.slug ?? '?'}`
  const required = ['cardRid', 'cardNumber', 'cardTitle', 'slug', 'track', 'stage', 'status', 'cardHash', 'syncedAt']
  for (const key of required) {
    check(typeof entry[key] === 'string' && entry[key].trim() !== '', `${label}：字段 ${key} 缺失或为空`)
  }
  check(Number.isInteger(entry.order) && entry.order > 0, `${label}：order 必须是正整数`)
  check(['active', 'archived'].includes(entry.status), `${label}：status 只能是 active 或 archived`)
  check(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(entry.cardRid ?? ''), `${label}：cardRid 不是合法 UUID`)
  check(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug ?? ''), `${label}：slug 只能是小写字母、数字和连字符`)
  if (entry.dir !== undefined) {
    check(typeof entry.dir === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.dir), `${label}：dir 只能是小写字母、数字和连字符`)
  }
  check(/^[A-Z][A-Z0-9]*-\d+(?:\.\d+)*[a-z]?$/.test(entry.cardNumber ?? ''), `${label}：卡片编号格式不合法`)
  check(/^\d{2}-[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.stage ?? ''), `${label}：stage 应形如 01-setup`)
  check(/^sha256:[0-9a-f]{64}$/.test(entry.cardHash ?? ''), `${label}：cardHash 必须是 sha256 哈希`)
  check(/^\d{4}-\d{2}-\d{2}$/.test(entry.syncedAt ?? ''), `${label}：syncedAt 应形如 2026-12-16`)

  if (seenRid.has(entry.cardRid)) errors.push(`${label}：cardRid 与 ${seenRid.get(entry.cardRid)} 重复`)
  else seenRid.set(entry.cardRid, label)

  if (seenSlug.has(entry.slug)) errors.push(`${label}：slug 与 ${seenSlug.get(entry.slug)} 重复`)
  else seenSlug.set(entry.slug, label)

  if (entry.status !== 'active') continue
  activeEntries.push(entry)
  activeAcceptanceKeys.add(`${entry.track}/${entry.slug}`)

  if (activeEntries.filter((item) => item.cardRid === entry.cardRid).length > 1) {
    errors.push(`${label}：同一张知识卡存在多个 active 练习`)
  }

  const relativeId = ['tracks', entry.track, 'stages', entry.stage, entry.slug].join('/')
  const relativeDir = ['tracks', entry.track, 'stages', entry.stage, entry.dir || entry.slug].join('/')
  const exerciseDir = path.join(repoRoot, relativeDir)
  const cardUrl = `${cardBaseUrl}/${entry.cardRid}`
  const exerciseUrl = `${repoBaseUrl}/tree/${branch}/${relativeDir}`

  if (!(await exists(exerciseDir))) {
    errors.push(`${label}：练习目录不存在 ${relativeDir}`)
    continue
  }

  const requiredFiles = ['README.md', '理解题.md', 'index.html', 'src/main.js']
  if (entry.track !== 'javascript') requiredFiles.push('src/App.vue')
  for (const file of requiredFiles) {
    if (!(await exists(path.join(exerciseDir, file)))) {
      errors.push(`${label}：缺少文件 ${relativeDir}/${file}`)
    }
  }

  if (!(await exists(path.join(repoRoot, 'tracks', entry.track, 'package.json')))) {
    errors.push(`${label}：缺少线级 package.json：tracks/${entry.track}/package.json`)
  }

  const readmePath = path.join(exerciseDir, 'README.md')
  if (await exists(readmePath)) {
    const readme = await readFile(readmePath, 'utf8')
    const cardLinks = [...readme.matchAll(new RegExp(`${escapeRegExp(cardBaseUrl)}/[0-9a-f-]{36}`, 'g'))].map((match) => match[0])
    check(cardLinks.length === 1, `${label}：README 必须恰好有一个线上知识卡链接，当前 ${cardLinks.length} 个`)
    if (cardLinks.length === 1) {
      check(cardLinks[0] === cardUrl, `${label}：README 的卡片链接不是本卡 ${cardUrl}`)
    }
    const understandingSection = extractSection(readme, '理解题')
    check(understandingSection !== null, `${label}：README 缺少“## 理解题”`)
    if (understandingSection !== null) {
      check(understandingSection.includes('理解题.md'), `${label}：README 的“## 理解题”应指向 理解题.md`)
      check(!/^- \[U\d+\]/m.test(understandingSection), `${label}：README 的“## 理解题”不应再放题目，应放在 理解题.md`)
    }
  }

  await checkAcceptance(entry, label)
  await checkUnderstanding(entry, exerciseDir, label)
  await checkRelativeImports(exerciseDir, label)

  if (cards) {
    const card = cards.get(entry.cardRid)
    check(Boolean(card), `${label}：卡片快照中没有该 rid`)
    if (card) {
      const content = typeof card.content === 'string' ? card.content : ''
      const name = typeof card.name === 'string' ? card.name : ''
      const computedHash = cardHash(name, content)
      check(card.public === true, `${label}：卡片必须公开`)
      check(entry.cardHash === computedHash, `${label}：cardHash 与卡片当前标题/正文不一致`)
      check(name === `${entry.cardNumber} ${entry.cardTitle}`, `${label}：清单里的编号或标题与卡片不一致`)

      const metadata = card.metadata ?? {}
      const refs = metadata.project_refs
      check(Array.isArray(refs) && refs.length === 1 && refs[0] === exerciseUrl, `${label}：卡片 metadata.project_refs 必须且只能放本练习地址 ${exerciseUrl}`)
      check(['implemented', 'demonstrated', 'exercised', 'referenced'].includes(metadata.coverage_level), `${label}：卡片 coverage_level 不合法`)
      check(typeof metadata.verification === 'string' && metadata.verification.trim() !== '', `${label}：卡片 verification 不能为空`)

      const repoLinks = [...content.matchAll(new RegExp(`${escapeRegExp(repoBaseUrl)}/(?:tree|blob)/[^\\s)]+`, 'g'))].map((match) => match[0])
      check(repoLinks.length === 1, `${label}：卡片正文必须恰好保留一个练习链接，当前 ${repoLinks.length} 个`)
      if (repoLinks.length === 1) check(repoLinks[0] === exerciseUrl, `${label}：卡片正文的练习链接不是 ${exerciseUrl}`)
      check(/^##\s+单点练习\s*$/m.test(content), `${label}：卡片正文缺少 ## 单点练习 区块`)
      check(!/^##+\s*(?:项目落点|项目经验)\s*$/m.test(content), `${label}：卡片正文仍残留旧项目章节`)
      check(!content.includes('starters/'), `${label}：卡片正文仍残留旧 starters 项目路径`)
      check(JSON.stringify(metadata).includes(exerciseUrl), `${label}：卡片 metadata 缺少本练习地址`)
    }
  }
}

for (const file of await listAcceptanceDocs(path.join(repoRoot, 'acceptance'))) {
  const relative = toPosix(path.relative(repoRoot, file))
  if (relative === 'acceptance/README.md' || relative === 'acceptance/_template.md') continue
  const parts = relative.split('/')
  if (parts.length !== 3) {
    errors.push(`验收单路径不合法：${relative}（应为 acceptance/<track>/<slug>.md）`)
    continue
  }
  if (!activeAcceptanceKeys.has(`${parts[1]}/${parts[2].replace(/\.md$/, '')}`)) {
    errors.push(`验收单没有对应的 active 练习：${relative}`)
  }
}

console.log(`仓库内校验：${activeEntries.length} 个 active 练习，${manifest.exercises.length} 条清单记录。`)

if (cards) {
  console.log(`线上卡片快照校验：${activeEntries.length} 张 active 卡片。`)
} else {
  console.log('提示：未提供 --cards 快照，本次未校验线上卡片哈希与卡片侧链接。')
}

if (errors.length > 0) {
  console.error(`\n发现 ${errors.length} 个问题：`)
  for (const error of errors) console.error(`- ${error}`)
  process.exitCode = 1
} else {
  console.log('校验通过。')
}
