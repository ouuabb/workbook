#!/usr/bin/env node
/*
 * 本文件教什么：
 *   练习版覆盖校验：79 张卡必须全部出现在源码里；核心卡标 @todo（45–55 张），其余标 @card；
 *   @todo 的编号必须按注释里的“阶段 N”出现在 docs/stages.md 的同一阶段。
 * API / 语法最小用法：
 *   const matches = line.matchAll(/@(card|todo)\s+(VUE3-\d+\.\d+\.\d+)/g)
 *   process.exitCode = failures.length > 0 ? 1 : 0
 * 在数据流里起什么作用：
 *   catalog（唯一真相）→ scanSource（源码标记与阶段）→ validate（对账 coverage.json 与 stages.md）
 *   → 终端报告/退出码；CI 执行 `npm run check:coverage` 即可拦住“文档写了、代码没写”的假覆盖。
 * 常见错误：
 *   1. 只数 @todo 不看阶段：练习卡会跑到错误章节，学员按文档找不到文件；
 *   2. 允许 @impl / @demo：练习版只有“待实现”和“只读讲解”两种状态；
 *   3. 正则只写两级编号：VUE3-2.1.1 会被漏掉；
 *   4. 把 @card 的“Vue 2 对应写法”说明删掉：机器仍能通过，但教学价值被破坏。
 * 相关文件：
 *   content/cards/catalog.json（79 卡目录）、docs/coverage.json（机器可读映射）、
 *   docs/stages.md（十阶段练习手册）、src/**（真实标记所在）。
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(scriptDir, '..')
const catalogPath = resolve(projectRoot, '../../content/cards/catalog.json')
const coveragePath = join(projectRoot, 'docs/coverage.json')
const stagesPath = join(projectRoot, 'docs/stages.md')

const PROJECT_NAME = 'vue2-project-exercises'
const MIN_TODO = 45
const MAX_TODO = 55
const ALLOWED_KINDS = new Set(['card', 'todo'])
const SOURCE_EXTENSIONS = new Set(['.js', '.vue'])
const MARKER_RE = /@(card|todo|impl|demo)\s+(VUE3-\d+\.\d+\.\d+)/g
const TWO_LEVEL_RE = /@(?:card|todo|impl|demo)\s+(VUE3-\d+\.\d+)(?![.\d])/g

const failures = []
const notes = []

function fail(message) {
  failures.push(message)
}

function note(message) {
  notes.push(message)
}

function readJson(file, label) {
  if (!existsSync(file)) {
    fail(`${label} 不存在：${relative(projectRoot, file)}`)
    return null
  }
  try {
    return JSON.parse(readFileSync(file, 'utf8'))
  } catch (error) {
    fail(`${label} 不是合法 JSON：${error.message}`)
    return null
  }
}

// 只扫 src 下的 js/vue，外加两个入口文件；不碰 node_modules 与 dist。
function collectSourceFiles(dir) {
  const files = []
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full))
    } else if (SOURCE_EXTENSIONS.has(entry.name.slice(entry.name.lastIndexOf('.')))) {
      files.push(full)
    }
  }
  return files
}

// 标记既可能在 // 注释里，也可能在 Vue 模板的 <!-- --> 里；逐行扫描并保留行号。
// 阶段写在标记同一行（[阶段 5 · …]）或下一行（阶段 5 · …）；练习卡必须能解析出 1–10。
function scanMarkers(files) {
  const markers = new Map()
  for (const file of files) {
    const relFile = relative(projectRoot, file).split('\\').join('/')
    const lines = readFileSync(file, 'utf8').split(/\r?\n/)

    lines.forEach((line, index) => {
      for (const match of line.matchAll(MARKER_RE)) {
        const kind = match[1]
        const id = match[2]

        if (!ALLOWED_KINDS.has(kind)) {
          fail(`${relFile}:${index + 1} 练习版不允许 @${kind}，只能是 @todo 或 @card（${id}）`)
          continue
        }

        const block = [line, lines[index + 1] || '', lines[index + 2] || ''].join(' ')
        const stageMatch = block.match(/阶段\s*(\d+)/)
        const stage = stageMatch ? Number(stageMatch[1]) : null

        if (kind === 'todo') {
          if (!stage || stage < 1 || stage > 10) {
            fail(`${relFile}:${index + 1} @todo ${id} 缺少“阶段 N”或超出 1–10`)
          }
          if (!/验收[:：]/.test(lines.slice(index, index + 12).join('\n'))) {
            fail(`${relFile}:${index + 1} @todo ${id} 缺少“验收：”说明`)
          }
        } else if (!/Vue 2|vue2/.test(block) && !/Vue 2|vue2/.test(lines.slice(index, index + 8).join(' '))) {
          fail(`${relFile}:${index + 1} @card ${id} 没有写明“Vue 2 对应写法”`)
        }

        if (!markers.has(id)) markers.set(id, [])
        markers.get(id).push({ file: relFile, kind, line: index + 1, stage })
      }

      for (const match of line.matchAll(TWO_LEVEL_RE)) {
        fail(`${relFile}:${index + 1} 使用了两级编号 ${match[2]}，catalog 要求三级编号`)
      }
    })
  }
  return markers
}

function classify(list) {
  const todos = list.filter((marker) => marker.kind === 'todo')
  const cards = list.filter((marker) => marker.kind === 'card')
  return {
    kind: todos.length > 0 ? 'todo' : 'card',
    stage: todos.length > 0 ? todos[0].stage : null,
    file: todos.length > 0 ? todos[0].file : cards[0] && cards[0].file
  }
}

// 解析 docs/stages.md：每个 `## 阶段 N` 到下一个二级标题之间的正文，供“同阶段”校验。
function parseStages(text) {
  const sections = new Map()
  let current = null
  let buffer = []
  const flush = () => {
    if (current !== null) sections.set(current, buffer.join('\n'))
  }
  for (const line of text.split(/\r?\n/)) {
    const heading = line.match(/^##\s+阶段\s*(\d+)\b/)
    if (heading) {
      flush()
      current = Number(heading[1])
      buffer = [line]
    } else if (/^##\s+/.test(line)) {
      flush()
      current = null
      buffer = [line]
    } else if (current !== null) {
      buffer.push(line)
    }
  }
  flush()
  return sections
}

const catalog = readJson(catalogPath, 'catalog.json')
if (!catalog) {
  console.error(failures.join('\n'))
  process.exit(1)
}

const catalogIds = catalog.cards.map((card) => card.id)
const catalogTitles = new Map(catalog.cards.map((card) => [card.id, card.title]))
if (catalogIds.length !== 79) {
  fail(`catalog 卡片数应为 79，实际 ${catalogIds.length}`)
}

const coverage = readJson(coveragePath, 'docs/coverage.json')
if (!existsSync(stagesPath)) {
  fail(`docs/stages.md 不存在（练习手册必须存在）`)
}

const sourceFiles = [
  ...collectSourceFiles(join(projectRoot, 'src')),
  join(projectRoot, 'index.html'),
  join(projectRoot, 'vite.config.js')
]
const markers = scanMarkers(sourceFiles)

// ① 源码必须覆盖 catalog 的全部编号。
for (const id of catalogIds) {
  if (!markers.has(id)) {
    fail(`源码缺少卡片标记：${id}（${catalogTitles.get(id)}）`)
  }
}

// ② 源码里不许出现 catalog 之外的编号，防止编号写错却看似通过。
for (const id of markers.keys()) {
  if (!catalogTitles.has(id)) {
    fail(`源码出现 catalog 之外的编号：${id}`)
  }
}

// ③ 分类：同一编号只要有一处 @todo 就算练习卡；统计必须落在 45–55。
const classified = new Map()
for (const [id, list] of markers) {
  if (!catalogTitles.has(id)) continue
  const info = classify(list)
  if (!info.file) {
    fail(`${id} 没有可用的标记位置`)
    continue
  }
  classified.set(id, info)
  const kinds = new Set(list.map((marker) => marker.kind))
  if (kinds.size > 1) {
    note(`${id} 同时出现 @todo 与 @card，按 @todo 计入（建议删除多余 @card）`)
  }
}

const todoIds = [...classified.entries()].filter(([, info]) => info.kind === 'todo').map(([id]) => id)
if (todoIds.length < MIN_TODO || todoIds.length > MAX_TODO) {
  fail(`@todo 数量应为 ${MIN_TODO}–${MAX_TODO}，实际 ${todoIds.length}`)
}

// ④ coverage.json 与源码分类、catalog 双向对账。
if (coverage) {
  if (coverage.project !== PROJECT_NAME) {
    fail(`coverage.json 的 project 应为 ${PROJECT_NAME}，实际 ${coverage.project}`)
  }
  if (!coverage.cards || typeof coverage.cards !== 'object' || Array.isArray(coverage.cards)) {
    fail('coverage.json 的 cards 必须是对象（id → 记录），不是数组')
  } else {
    const coverageIds = Object.keys(coverage.cards)
    for (const id of catalogIds) {
      if (!coverageIds.includes(id)) fail(`coverage.json 缺少编号：${id}`)
    }
    for (const id of coverageIds) {
      if (!catalogTitles.has(id)) {
        fail(`coverage.json 出现 catalog 之外的编号：${id}`)
        continue
      }
      const entry = coverage.cards[id]
      if (!entry || typeof entry !== 'object') {
        fail(`coverage.json 的 ${id} 记录格式不正确`)
        continue
      }
      if (!ALLOWED_KINDS.has(entry.kind)) {
        fail(`coverage.json 的 ${id} kind 非法：${entry.kind}`)
        continue
      }
      const info = classified.get(id)
      if (!info) continue
      if (info.kind !== entry.kind) {
        fail(`coverage.json 的 ${id} 标为 ${entry.kind}，源码分类为 ${info.kind}`)
      }
      const file = String(entry.file || '').split('\\').join('/')
      if (!existsSync(join(projectRoot, file))) {
        fail(`coverage.json 的 ${id} 指向不存在的文件：${file}`)
        continue
      }
      const actual = (markers.get(id) || []).some(
        (marker) => marker.file === file && marker.kind === entry.kind
      )
      if (!actual) {
        fail(`coverage.json 的 ${id} 与源码标记不一致：${file} 需要 @${entry.kind} ${id}`)
      }
      if (entry.kind === 'todo') {
        if (!Number.isInteger(entry.stage) || entry.stage < 1 || entry.stage > 10) {
          fail(`coverage.json 的 ${id} 是 todo，但 stage 不是 1–10：${entry.stage}`)
        } else if (entry.stage !== info.stage) {
          fail(`coverage.json 的 ${id} 阶段为 ${entry.stage}，源码注释为 ${info.stage}`)
        }
      }
    }
  }
}

// ⑤ 每个 @todo 必须出现在 docs/stages.md 的同阶段。
if (existsSync(stagesPath)) {
  const stagesText = readFileSync(stagesPath, 'utf8')
  const sections = parseStages(stagesText)
  if (sections.size !== 10) {
    fail(`docs/stages.md 应包含 10 个“## 阶段 N”小节，实际 ${sections.size}`)
  }
  for (const id of todoIds) {
    const info = classified.get(id)
    const section = sections.get(info.stage)
    if (!section) {
      fail(`docs/stages.md 缺少阶段 ${info.stage}，无法覆盖 ${id}`)
    } else if (!section.includes(id)) {
      fail(`docs/stages.md 的阶段 ${info.stage} 没有出现 ${id}（${catalogTitles.get(id)}）`)
    }
    const occurrences = stagesText.split(id).length - 1
    if (occurrences > 2) {
      note(`docs/stages.md 里 ${id} 出现 ${occurrences} 次，建议只保留同阶段一处`)
    }
  }
  // 只读卡也应能在手册末尾的清单里找到，避免“源码有、文档没提”。
  for (const id of catalogIds) {
    if (!stagesText.includes(id)) fail(`docs/stages.md 完全没有提到 ${id}`)
  }
}

if (failures.length === 0) {
  const cardCount = catalogIds.length - todoIds.length
  console.log(
    `✅ 覆盖校验通过：${catalogIds.length}/79 张卡；@todo ${todoIds.length} 张（要求 ${MIN_TODO}–${MAX_TODO}），@card ${cardCount} 张，阶段 10 个。`
  )
  for (const message of notes) console.log(`   · ${message}`)
  process.exitCode = 0
} else {
  console.error(`❌ 覆盖校验失败，共 ${failures.length} 条：`)
  for (const message of failures) console.error(`   - ${message}`)
  if (notes.length) {
    console.error('提示：')
    for (const message of notes) console.error(`   · ${message}`)
  }
  process.exitCode = 1
}
