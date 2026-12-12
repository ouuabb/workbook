#!/usr/bin/env node
/**
 * 扫描四套教学项目源码里的 @card / @demo / @impl / @todo 标记，生成覆盖矩阵。
 *
 * 用法：
 *   node scripts/scan-coverage.mjs            # 打印报告，缺卡时 exit 1
 *   node scripts/scan-coverage.mjs --json     # 只输出 coverage.json 内容
 *
 * 输出：
 *   content/cards/coverage.json  机器可读矩阵
 *   content/cards/coverage.md    人读表格（不含卡片链接，链接由 build-coverage-note 补）
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs'
import { join, relative, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const PROJECTS = [
  { dir: 'starters/vue3-project', key: 'vue3Ref', label: 'vue3 参考版', mode: 'ref' },
  { dir: 'starters/vue3-project-exercises', key: 'vue3Ex', label: 'vue3 练习版', mode: 'exercise' },
  { dir: 'starters/vue2-project', key: 'vue2Ref', label: 'vue2 参考版', mode: 'ref' },
  { dir: 'starters/vue2-project-exercises', key: 'vue2Ex', label: 'vue2 练习版', mode: 'exercise' },
]
const KIND_LEVEL = { todo: 'exercised', impl: 'implemented', demo: 'demonstrated', card: 'referenced' }
const KIND_RANK = { exercised: 4, implemented: 3, demonstrated: 2, referenced: 1 }
const MARKER_RE = /@(card|impl|demo|todo)\s+(VUE3-\d+(?:\.\d+)*)\b\s*(.*)$/g
const SKIP_DIRS = new Set(['node_modules', 'dist', '.git', '.vite', 'coverage'])

function walk(dir, out = []) {
  let entries
  try {
    entries = readdirSync(dir)
  } catch {
    return out
  }
  for (const entry of entries) {
    const full = join(dir, entry)
    const st = statSync(full)
    if (st.isDirectory()) {
      if (!SKIP_DIRS.has(entry)) walk(full, out)
    } else if (/\.(vue|js|mjs|ts|css|html|md|json)$/.test(entry)) {
      out.push(full)
    }
  }
  return out
}

const catalog = JSON.parse(readFileSync(join(ROOT, 'content/cards/catalog.json'), 'utf8'))
const ids = catalog.cards.map((card) => card.id)

const matrix = Object.fromEntries(ids.map((id) => [id, {}]))
const problems = []

for (const project of PROJECTS) {
  const projectDir = join(ROOT, project.dir)
  const hits = Object.fromEntries(ids.map((id) => [id, []]))
  for (const file of walk(projectDir)) {
    const rel = relative(projectDir, file).split(sep).join('/')
    const lines = readFileSync(file, 'utf8').split(/\r?\n/)
    lines.forEach((line, index) => {
      for (const match of line.matchAll(MARKER_RE)) {
        const [, kind, id, note] = match
        if (!hits[id]) {
          problems.push(`${project.dir}/${rel}:${index + 1} 未知编号 ${id}`)
          continue
        }
        // 说明可以写在同一行，也可以写在紧随其后的下一行（练习版 TODO 块习惯把「目标」放在下一行）。
        let noteText = note.trim()
        if (!noteText && index + 1 < lines.length) noteText = lines[index + 1].trim()
        if (!noteText) problems.push(`${project.dir}/${rel}:${index + 1} ${id} 标记缺少说明`)
        hits[id].push({ file: rel, line: index + 1, kind, note: noteText })
      }
    })
  }
  for (const id of ids) {
    const list = hits[id]
    if (list.length === 0) {
      problems.push(`${project.label} 缺卡 ${id}`)
      matrix[id][project.key] = { level: null, refs: [] }
      continue
    }
    const best = list.reduce((acc, item) => (KIND_RANK[KIND_LEVEL[item.kind]] > KIND_RANK[KIND_LEVEL[acc.kind]] ? item : acc), list[0])
    matrix[id][project.key] = {
      level: KIND_LEVEL[best.kind],
      refs: list.map((item) => `${project.dir}/${item.file}`),
      primary: `${project.dir}/${best.file}`,
      note: best.note,
    }
  }
}

// 卡片级覆盖：exercised > implemented > demonstrated > referenced
const coverage = {}
for (const id of ids) {
  const cells = matrix[id]
  const all = Object.values(cells).flatMap((cell) => (cell.level ? [cell.level] : []))
  const level = all.sort((a, b) => KIND_RANK[b] - KIND_RANK[a])[0] || null
  const refs = [...new Set(Object.values(cells).flatMap((cell) => cell.refs || []))]
  coverage[id] = { level, refs, projects: cells }
}

const out = {
  generatedAt: new Date().toISOString(),
  catalogCount: ids.length,
  cardLevelRule: 'exercised > implemented > demonstrated > referenced',
  matrix: coverage,
}
writeFileSync(join(ROOT, 'content/cards/coverage.json'), JSON.stringify(out, null, 2) + '\n')

const header = `# 卡片覆盖矩阵（自动生成）
`
const lines = [
  header,
  `共 ${ids.length} 张卡；等级说明：exercised=练习版有 TODO，implemented=参考版有真实实现，demonstrated=有演示，referenced=仅注释引用。`,
  '',
  '| 编号 | 卡片 | vue3 参考 | vue3 练习 | vue2 参考 | vue2 练习 | 卡片等级 |',
  '| --- | --- | --- | --- | --- | --- | --- |',
]
const levelLabel = { exercised: 'exercised', implemented: 'implemented', demonstrated: 'demonstrated', referenced: 'referenced' }
for (const card of catalog.cards) {
  const cells = PROJECTS.map((project) => levelLabel[coverage[card.id].projects[project.key].level] || '**缺失**')
  lines.push(`| ${card.id} | ${card.title} | ${cells.join(' | ')} | ${coverage[card.id].level || '**缺失**'} |`)
}
writeFileSync(join(ROOT, 'content/cards/coverage.md'), lines.join('\n') + '\n')

const missing = ids.filter((id) => PROJECTS.some((project) => !coverage[id].projects[project.key].level))
console.log(`catalog: ${ids.length} cards`)
for (const project of PROJECTS) {
  const covered = ids.filter((id) => coverage[id].projects[project.key].level).length
  console.log(`${project.label}: ${covered}/${ids.length}`)
}
if (problems.length) {
  console.log(`\n问题 ${problems.length} 条：`)
  for (const problem of problems.slice(0, 120)) console.log('  - ' + problem)
  if (problems.length > 120) console.log(`  ... 其余 ${problems.length - 120} 条省略`)
  process.exitCode = 1
} else {
  console.log('\n全部编号覆盖完整。')
}
