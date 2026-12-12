#!/usr/bin/env node
/**
 * scripts/check-coverage.mjs —— 知识卡覆盖校验
 *
 * 用法：
 *   node scripts/check-coverage.mjs           校验 docs/coverage.json 与源码标记
 *   node scripts/check-coverage.mjs --write   从源码标记重新生成 docs/coverage.json
 *
 * docs/coverage.json 采用规格第 5 节的形状（练习版把 kind 收紧为 todo | card）：
 *   { "project": "vue3-project-exercises", "cards": { "VUE3-2.1": [{ "file": "...", "kind": "todo", "note": "..." }] } }
 *
 * 练习版的校验规则：
 *   1. 卡片目录 content/cards/catalog.json 里 79 个编号必须全部出现在 coverage.json 的 cards 里；
 *   2. 每个编号至少有一条 { file, kind, note } 记录，kind 只能是 todo（留白）或 card（引用讲解）；
 *   3. file 必须真实存在，且文件里能找到「同编号 + 同 kind」的标记；
 *   4. 标记后必须有说明文字（同一行或下一行），只写编号不算覆盖；
 *   5. 同一文件里同一编号只能出现一次；源码里的编号必须在目录中；
 *   6. 不允许 @impl / @demo（练习版只留 TODO 与讲解注释）；
 *   7. @todo 的数量必须落在 45–55（核心卡留白，避免整页都是坑）；
 *   8. 每个 @todo 编号都必须出现在 docs/stages.md 里（学生按阶段任务书做）。
 *
 * 为什么单独写脚本：79 张卡分散在 30 多个文件里，人工核对必然漏；
 * 机器可读的 coverage.json 也让另外三个项目（Vue2 / 练习版）能用同一个格式比对。
 */

import { readFileSync, writeFileSync, readdirSync, statSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const CATALOG_PATH = resolve(ROOT, '..', '..', 'content', 'cards', 'catalog.json')
const COVERAGE_PATH = join(ROOT, 'docs', 'coverage.json')
const WRITE_MODE = process.argv.includes('--write')
const PROJECT_NAME = 'vue3-project-exercises'

const SOURCE_EXT = ['.vue', '.js', '.mjs', '.css', '.html']
const KINDS = new Set(['card', 'todo'])
const STAGES_PATH = join(ROOT, 'docs', 'stages.md')
const MIN_TODO = 45
const MAX_TODO = 55
// 编号有三段（VUE3-1.1.1）的写法，但规格示例也允许两段（VUE3-2.1），这里统一捕获。
const MARKER_RE = /@(impl|demo|card|todo)\s+(VUE3-[0-9]+(?:\.[0-9]+)+)/

/** 递归列出 src/ 以及根部的 index.html、vite.config.js —— 这些是「源码」范围。 */
function listSourceFiles() {
  const files = []
  const walk = (dir) => {
    for (const entry of readdirSync(dir)) {
      const full = join(dir, entry)
      const stats = statSync(full)
      if (stats.isDirectory()) {
        if (entry === 'node_modules' || entry === 'dist') continue
        walk(full)
      } else if (SOURCE_EXT.some((ext) => entry.endsWith(ext))) {
        files.push(full)
      }
    }
  }
  walk(join(ROOT, 'src'))
  for (const name of ['index.html', 'vite.config.js']) {
    const full = join(ROOT, name)
    if (existsSync(full)) files.push(full)
  }
  return files
}

/** 把标记同一行的剩余文字清理成说明；没有就找下一行。 */
function cleanNote(raw) {
  return raw
    .replace(/^[\s*:：—-]+/, '')
    .replace(/[*/]+\s*$/, '')
    .replace(/-->$/, '')
    .trim()
}

function parseMarkers(file) {
  const text = readFileSync(file, 'utf8')
  const lines = text.split(/\r?\n/)
  const markers = []
  lines.forEach((line, index) => {
    const match = MARKER_RE.exec(line)
    if (!match) return
    const after = line.slice(match.index + match[0].length)
    const next = lines[index + 1] ?? ''
    const note = cleanNote(after) || cleanNote(next.replace(/^\s*(\*|\/\/|<!--)?/, ''))
    markers.push({
      id: match[2],
      kind: match[1],
      file: relative(ROOT, file).split('\\').join('/'),
      line: index + 1,
      note,
    })
  })
  return markers
}

function readCatalog() {
  const catalog = JSON.parse(readFileSync(CATALOG_PATH, 'utf8'))
  // 目录结构是 { schema, prefix, cards: [{ id, title, concept, source }] }，id 形如 VUE3-2.3.2。
  const cards = (catalog.cards ?? []).map((card) => ({ id: card.id, title: card.title }))
  if (!cards.length) throw new Error(`卡片目录为空或结构不符：${CATALOG_PATH}`)
  return cards
}

function buildCoverage(catalog, allMarkers) {
  const cards = {}
  for (const card of catalog) {
    cards[card.id] = allMarkers
      .filter((marker) => marker.id === card.id)
      .sort((a, b) => a.file.localeCompare(b.file))
      .map((marker) => ({
        file: marker.file,
        kind: marker.kind,
        note: marker.note.length > 160 ? `${marker.note.slice(0, 157)}...` : marker.note,
      }))
  }
  return { project: PROJECT_NAME, generatedBy: 'node scripts/check-coverage.mjs --write', total: catalog.length, cards }
}

function main() {
  const catalog = readCatalog()
  const known = new Map(catalog.map((card) => [card.id, card]))
  const problems = []

  // 1. 扫描源码，收集全部标记；同时记录「文件 + 编号」的重复情况。
  const allMarkers = []
  const seenInFile = new Map()
  for (const file of listSourceFiles()) {
    for (const marker of parseMarkers(file)) {
      allMarkers.push(marker)
      const key = `${marker.file}::${marker.id}`
      if (seenInFile.has(key)) {
        problems.push(`${marker.id} 在 ${marker.file} 里出现了多次（规格要求同一文件同一编号只写一次）`)
      }
      seenInFile.set(key, true)
      if (!known.has(marker.id)) {
        problems.push(`未知编号 ${marker.id}（${marker.file}:${marker.line}），目录中没有这张卡`)
      }
      if (!KINDS.has(marker.kind)) {
        problems.push(`${marker.file}:${marker.line} 的标记类型 ${marker.kind} 不合法`)
      }
      if (marker.kind === 'impl' || marker.kind === 'demo') {
        problems.push(`${marker.id}（${marker.file}:${marker.line}）用了 @${marker.kind}，练习版只允许 @todo / @card`)
      }
      if (!marker.note) {
        problems.push(`${marker.id}（${marker.file}:${marker.line}）缺少说明文字`)
      }
    }
  }

  // 2. 练习版专属：todo 数量区间 + 每个 todo 都要在 docs/stages.md 里出现。
  const todoMarkers = allMarkers.filter((marker) => marker.kind === 'todo')
  if (todoMarkers.length < MIN_TODO || todoMarkers.length > MAX_TODO) {
    problems.push(`@todo 数量是 ${todoMarkers.length}，要求落在 ${MIN_TODO}–${MAX_TODO}`)
  }
  const stagesText = existsSync(STAGES_PATH) ? readFileSync(STAGES_PATH, 'utf8') : ''
  if (!stagesText) {
    problems.push('缺少 docs/stages.md（每个 @todo 都要能在对应阶段找到同编号）')
  } else {
    const stageCount = (stagesText.match(/^## 阶段 /gm) ?? []).length
    if (stageCount !== 10) problems.push(`docs/stages.md 的阶段数应为 10，实际 ${stageCount}`)
    for (const marker of todoMarkers) {
      if (!stagesText.includes(marker.id)) {
        problems.push(`${marker.id}（${marker.file}:${marker.line}）在 docs/stages.md 里找不到同编号`)
      }
    }
  }
  const uniqueIds = new Set(allMarkers.map((marker) => marker.id))
  console.log(`源码唯一编号：${uniqueIds.size} / ${catalog.length}；@todo ${todoMarkers.length} 条，@card ${allMarkers.length - todoMarkers.length} 条`)

  // 3. --write：用源码标记重建 coverage.json（缺卡的编号会得到空数组，下一步会报出来）。
  if (WRITE_MODE) {
    const payload = buildCoverage(catalog, allMarkers)
    mkdirSync(dirname(COVERAGE_PATH), { recursive: true })
    writeFileSync(COVERAGE_PATH, `${JSON.stringify(payload, null, 2)}\n`, 'utf8')
    console.log(`已从源码标记生成 ${relative(ROOT, COVERAGE_PATH)}`)
  }

  // 4. 校验 coverage.json 本身。
  if (!existsSync(COVERAGE_PATH)) {
    problems.push('缺少 docs/coverage.json，先运行 node scripts/check-coverage.mjs --write')
  } else {
    const coverage = JSON.parse(readFileSync(COVERAGE_PATH, 'utf8'))
    if (coverage.project !== PROJECT_NAME) {
      problems.push(`coverage.json 的 project 应为 ${PROJECT_NAME}，实际是 ${coverage.project}`)
    }
    const entries = coverage.cards ?? {}
    if (typeof entries !== 'object' || Array.isArray(entries)) {
      problems.push('coverage.json 的 cards 必须是「编号 -> 记录数组」的对象')
    } else {
      const covered = []
      for (const card of catalog) {
        const list = entries[card.id]
        if (!Array.isArray(list) || !list.length) {
          problems.push(`coverage.json 缺少 ${card.id}（${card.title}）`)
          continue
        }
        covered.push(card.id)
        for (const item of list) {
          if (!item.file || !item.kind) {
            problems.push(`${card.id} 的记录缺少 file 或 kind`)
            continue
          }
          const full = join(ROOT, item.file)
          if (!existsSync(full)) {
            problems.push(`${card.id} 关联的文件不存在：${item.file}`)
            continue
          }
          const hit = parseMarkers(full).find((marker) => marker.id === card.id && marker.kind === item.kind)
          if (!hit) {
            problems.push(`${card.id} 在 ${item.file} 里找不到「${item.kind}」类型的标记`)
          }
          if (!item.note || !String(item.note).trim()) {
            problems.push(`${card.id} -> ${item.file} 的 note 为空`)
          }
        }
      }
      for (const id of Object.keys(entries)) {
        if (!known.has(id)) problems.push(`coverage.json 里有多余编号 ${id}`)
      }

      const kinds = allMarkers.reduce((acc, marker) => {
        acc[marker.kind] = (acc[marker.kind] ?? 0) + 1
        return acc
      }, {})
      console.log(`卡片总数：${catalog.length}`)
      console.log(`源码标记：${allMarkers.length} 条（${Object.entries(kinds).map(([k, n]) => `${k} ${n}`).join('，')}），覆盖 ${covered.length} / ${catalog.length} 个编号`)

      if (covered.length < catalog.length) {
        const missingIds = new Set(catalog.map((card) => card.id).filter((id) => !covered.includes(id)))
        console.error(`\n缺少覆盖的编号（${missingIds.size} 个）：`)
        for (const card of catalog) {
          if (missingIds.has(card.id)) console.error(`  - ${card.id}  ${card.title}`)
        }
      }
    }
  }

  if (problems.length) {
    console.error(`\n校验失败（${problems.length} 项）：`)
    for (const problem of problems) console.error(`  - ${problem}`)
    process.exitCode = 1
    return
  }

  console.log('\n覆盖校验通过：79 个编号全部有标记、有文件、有说明。')
}

main()
