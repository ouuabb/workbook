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

  if (activeEntries.filter((item) => item.cardRid === entry.cardRid).length > 1) {
    errors.push(`${label}：同一张知识卡存在多个 active 练习`)
  }

  const relativeDir = ['tracks', entry.track, 'stages', entry.stage, entry.slug].join('/')
  const exerciseDir = path.join(repoRoot, relativeDir)
  const cardUrl = `${cardBaseUrl}/${entry.cardRid}`
  const exerciseUrl = `${repoBaseUrl}/tree/${branch}/${relativeDir}`

  if (!(await exists(exerciseDir))) {
    errors.push(`${label}：练习目录不存在 ${relativeDir}`)
    continue
  }

  for (const file of ['README.md', 'index.html', 'src/main.js', 'src/App.vue']) {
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
  }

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
