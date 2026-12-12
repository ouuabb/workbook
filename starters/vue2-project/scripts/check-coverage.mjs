#!/usr/bin/env node
/*
 * 本文件教什么：
 *   覆盖校验脚本：把 content/cards/catalog.json 的 79 个编号与源码标记、docs/coverage.json 对账，
 *   任何一张卡缺失、重复、类型不合法或标记写错，都以非 0 退出码结束。
 * API / 语法最小用法：
 *   import { readFileSync, readdirSync } from 'node:fs'
 *   const matches = line.matchAll(/@(card|demo|impl|todo)\s+(VUE3-\d+\.\d+\.\d+)/g)
 *   process.exitCode = failures.length > 0 ? 1 : 0
 * 在数据流里起什么作用：
 *   catalog（唯一真相）→ scanSource（源码标记）→ validate（双向对账）→ 终端报告/退出码；
 *   CI 只要执行 `node scripts/check-coverage.mjs`，就能阻止“文档说有、代码没写”的假覆盖。
 * 常见错误：
 *   1. 只校验“源码里有标记”，不校验 coverage.json：文档与代码会各说各话；
 *   2. 正则只写 VUE3-2.1，漏掉三级编号 VUE3-2.1.1，导致全部卡都被判缺失；
 *   3. 把 @card 的“Vue 2 对应写法”说明删掉：机器仍能通过，但教学价值被破坏，本脚本一并校验；
 *   4. 在参考版里写 @todo：参考版必须可运行，TODO 只属于练习版，本脚本直接报错。
 * 相关文件：
 *   content/cards/catalog.json（79 卡目录）、docs/coverage.json（人工可读的映射）、
 *   docs/reading-order.md（按卡号给出的阅读路径）、src/**（真实标记所在）。
 * 阅读顺序：
 *   content/cards/catalog.json → docs/coverage.json → 本文件 → 任意 src/ 文件里的标记。
 */

import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const scriptDir = dirname(fileURLToPath(import.meta.url))
const projectRoot = resolve(scriptDir, '..')
const catalogPath = resolve(projectRoot, '../../content/cards/catalog.json')
const coveragePath = join(projectRoot, 'docs/coverage.json')

const MARKER_RE = /@(card|demo|impl|todo)\s+(VUE3-\d+\.\d+\.\d+)/g
const TWO_LEVEL_RE = /@(card|demo|impl|todo)\s+(VUE3-\d+\.\d+)(?![.\d])/g
const ALLOWED_KINDS = new Set(['impl', 'demo', 'card'])
const SOURCE_EXTENSIONS = new Set(['.js', '.vue'])

const failures = []
const notes = []

function fail(message) {
  failures.push(message)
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

// 递归收集源码文件；只扫 src 下的 js/vue，加上两个入口文件，避免扫进 node_modules。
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

// 标记既可能出现在 // 注释里，也可能出现在 Vue 模板的 <!-- --> 里；
// 用逐行正则可以同时覆盖两种，并保留行号方便定位。
function scanMarkers(files) {
  const markers = new Map()
  for (const file of files) {
    const relFile = relative(projectRoot, file).split('\\').join('/')
    const lines = readFileSync(file, 'utf8').split(/\r?\n/)
    const seenInFile = new Set()

    lines.forEach((line, index) => {
      for (const match of line.matchAll(MARKER_RE)) {
        const kind = match[1]
        const id = match[2]

        if (kind === 'todo') {
          fail(`${relFile}:${index + 1} 参考版不允许 @todo（TODO 只属于练习版）`)
        }
        if (seenInFile.has(id)) {
          fail(`${relFile}:${index + 1} 同一文件同一编号重复标记：${id}`)
        }
        seenInFile.add(id)

        if (kind === 'card') {
          const block = lines.slice(index, index + 4).join(' ')
          if (!/Vue 2|vue2/.test(block)) {
            fail(`${relFile}:${index + 1} @card ${id} 没有写明“Vue 2 对应写法”`)
          }
        }

        if (!markers.has(id)) markers.set(id, [])
        markers.get(id).push({ file: relFile, kind, line: index + 1 })
      }

      for (const match of line.matchAll(TWO_LEVEL_RE)) {
        fail(`${relFile}:${index + 1} 使用了两级编号 ${match[2]}，catalog 要求三级编号（如 ${match[2]}.1）`)
      }
    })
  }
  return markers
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
const sourceFiles = [
  ...collectSourceFiles(join(projectRoot, 'src')),
  join(projectRoot, 'index.html'),
  join(projectRoot, 'vite.config.js')
]
const markers = scanMarkers(sourceFiles)

// ① 源码必须覆盖 catalog 的全部编号；这是“代码真的教了这张卡”的硬门槛。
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

// ③ coverage.json 必须与 catalog 一一对应，且每条都能在源码里找到同文件、同 kind 的标记。
if (coverage) {
  if (coverage.project !== 'vue2-project') {
    fail(`coverage.json 的 project 应为 vue2-project，实际 ${coverage.project}`)
  }
  if (!coverage.cards || typeof coverage.cards !== 'object') {
    fail('coverage.json 缺少 cards 对象')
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
      const entries = coverage.cards[id]
      if (!Array.isArray(entries) || entries.length === 0) {
        fail(`coverage.json 的 ${id} 必须至少有一条记录`)
        continue
      }
      for (const entry of entries) {
        if (!ALLOWED_KINDS.has(entry.kind)) {
          fail(`coverage.json 的 ${id} kind 非法：${entry.kind}`)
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
      }
    }

    const claimed = new Set()
    for (const [id, entries] of Object.entries(coverage.cards)) {
      for (const entry of entries) {
        claimed.add(`${id}|${String(entry.file || '').split('\\').join('/')}|${entry.kind}`)
      }
    }
    for (const [id, list] of markers) {
      for (const marker of list) {
        const key = `${id}|${marker.file}|${marker.kind}`
        if (!claimed.has(key)) {
          fail(`源码标记未写入 coverage.json：${marker.file}:${marker.line} @${marker.kind} ${id}`)
        }
      }
    }
  }
}

const locationCount = [...markers.values()].reduce((total, list) => total + list.length, 0)
const kindCount = { impl: 0, demo: 0, card: 0 }
for (const list of markers.values()) {
  for (const marker of list) kindCount[marker.kind] += 1
}

if (failures.length > 0) {
  console.error(`\n✗ 覆盖校验失败（${failures.length} 项）：`)
  for (const message of failures) console.error(`  - ${message}`)
  process.exit(1)
}

notes.push(`✓ catalog 卡片：${catalogIds.length}`)
notes.push(`✓ 源码标记位置：${locationCount}（@impl ${kindCount.impl} / @demo ${kindCount.demo} / @card ${kindCount.card}）`)
notes.push(`✓ coverage.json 与源码一致`)
console.log(notes.join('\n'))
