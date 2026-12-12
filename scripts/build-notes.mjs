#!/usr/bin/env node
/**
 * 生成两张 note 的正文：总索引与项目覆盖表。
 *
 * 输入：
 *   content/cards/catalog.json   卡片目录（79 张）
 *   content/cards/coverage.json  四套项目覆盖矩阵（scan-coverage.mjs 生成）
 *   content/cards/rids.json      { "VUE3-1.1": "<rid>" }（卡片创建后回填）
 *
 * 输出：
 *   content/cards/index.md
 *   content/cards/coverage-note.md
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const SITE = 'https://cordis.234.wiki'
const catalog = JSON.parse(readFileSync(join(ROOT, 'content/cards/catalog.json'), 'utf8'))
const coverage = JSON.parse(readFileSync(join(ROOT, 'content/cards/coverage.json'), 'utf8'))
const ridsPath = join(ROOT, 'content/cards/rids.json')
const rids = existsSync(ridsPath) ? JSON.parse(readFileSync(ridsPath, 'utf8')) : {}

const missing = catalog.cards.filter((card) => !rids[card.id])
if (missing.length) {
  console.error(`rids.json 缺少 ${missing.length} 张卡片：${missing.map((c) => c.id).join(', ')}`)
  process.exit(1)
}

const levelLabel = {
  exercised: 'exercised（练习 TODO）',
  implemented: 'implemented（真实实现）',
  demonstrated: 'demonstrated（演示）',
  referenced: 'referenced（注释引用）',
  null: '缺失',
}

const indexLines = [
  '# Vue 3 原子知识卡 · 总索引',
  '',
  `> ${catalog.cards.length} 张公开卡片，从旧 \`vue\` 容器的 18 篇主题笔记原子化重拆而来。卢曼编号是身份，只增不改；旧笔记与旧粗卡保持原样、仅作来源，新卡片不与它们耦合。`,
  '>',
  '> 类型说明：卡片是 `knowledge-card`（有编号校验、版本与覆盖元数据），索引与覆盖表是 `note`。公共站点只给 `knowledge-card` 开 `/cards/:rid` 阅读页，因此本索引逐张给出直达链接。',
  '',
]

for (const series of catalog.series) {
  const cards = catalog.cards.filter((card) => Number(card.id.split('-')[1].split('.')[0]) === series.no)
  indexLines.push(`## ${series.no}. ${series.name}（${cards.length} 张）`, '')
  for (const card of cards) {
    indexLines.push(`- [${card.id} ${card.title}](${SITE}/cards/${rids[card.id]}) — ${card.concept}`)
  }
  indexLines.push('')
}

indexLines.push(
  '## 阅读方式',
  '',
  '- 按编号顺序读：编号系列对应「入口 → 响应式 → 派生 → 监听 → 生命周期 → 模板引用 → 通信 → 插槽 → 复用 → 工程化」的学习顺序。',
  '- 每张卡都有「概念 / 最小示例 / 边界与常见错误 / 项目落点 / 自测」五段，可以先做自测再读正文。',
  '- 项目落点指向 `vue-learning-lab/starters/` 下的四套 API 调试台，覆盖等级见项目覆盖表。',
  '',
  '## 维护约定',
  '',
  '- 编号即身份：新卡只能追加新编号，不能改旧编号或复用已删除编号。',
  '- 正文改动后用「保存并存版本」生成新版本（如 1.1、2.0），不覆盖旧版本。',
  '- 覆盖等级与 `project_refs` 由 `vue-learning-lab/scripts/scan-coverage.mjs` 扫描源码 `@card/@impl/@demo/@todo` 标记后回填。',
  '- 旧 `vue` 容器的 18 篇笔记只作事实来源，不再更新，也不与新容器建立父子关系。',
)

const projectMeta = [
  { key: 'vue3Ref', label: 'vue3 参考版', dir: 'starters/vue3-project' },
  { key: 'vue3Ex', label: 'vue3 练习版', dir: 'starters/vue3-project-exercises' },
  { key: 'vue2Ref', label: 'vue2 参考版', dir: 'starters/vue2-project' },
  { key: 'vue2Ex', label: 'vue2 练习版', dir: 'starters/vue2-project-exercises' },
]

function countLevels(key) {
  const counts = { implemented: 0, demonstrated: 0, referenced: 0, exercised: 0, null: 0 }
  for (const card of catalog.cards) {
    const cell = coverage.matrix[card.id]?.projects?.[key]
    counts[cell?.level || 'null'] += 1
  }
  return counts
}

const coverageLines = [
  '# Vue 3 原子知识卡 · 项目覆盖表',
  '',
  '> 覆盖对象：`vue-learning-lab/starters/` 下四套「API 调试台」教学项目。等级含义：`exercised` 练习版有对应 TODO；`implemented` 参考版有真实实现；`demonstrated` 有可运行演示/种子数据；`referenced` 仅注释引用。卡片级覆盖取四套项目中的最高级（exercised > implemented > demonstrated > referenced）。',
  '>',
  '> 本表由 `vue-learning-lab/scripts/scan-coverage.mjs` 扫描源码里的 `@card/@impl/@demo/@todo` 标记生成，不手工维护；每张卡的 `project_refs` 元数据与之同源。',
  '',
  '## 总览',
  '',
  '| 项目 | implemented | demonstrated | exercised | referenced | 覆盖 |',
  '| --- | --- | --- | --- | --- | --- |',
]
for (const project of projectMeta) {
  const counts = countLevels(project.key)
  const covered = catalog.cards.length - counts.null
  coverageLines.push(
    `| ${project.label}（\`${project.dir}\`） | ${counts.implemented} | ${counts.demonstrated} | ${counts.exercised} | ${counts.referenced} | ${covered}/${catalog.cards.length} |`,
  )
}
coverageLines.push('', '## 逐卡矩阵', '', '| 编号 | 卡片 | vue3 参考 | vue3 练习 | vue2 参考 | vue2 练习 |', '| --- | --- | --- | --- | --- | --- |')
for (const card of catalog.cards) {
  const cells = projectMeta.map((project) => {
    const cell = coverage.matrix[card.id]?.projects?.[project.key]
    return levelLabel[cell?.level || 'null']
  })
  coverageLines.push(`| [${card.id}](${SITE}/cards/${rids[card.id]}) | ${card.title} | ${cells.join(' | ')} |`)
}
coverageLines.push('', '## 统计口径', '', '- 一张卡在一个项目里可以有多处标记，取最高等级计入矩阵；全部落点写入该卡 `metadata.project_refs`。')
coverageLines.push('- 练习版 `exercised` 表示该卡在练习版有可验收的 TODO 任务，具体阶段见各项目 `docs/stages.md`。')
coverageLines.push('- 重新生成：在 `vue-learning-lab` 下执行 `node scripts/scan-coverage.mjs && node scripts/build-notes.mjs`。')

writeFileSync(join(ROOT, 'content/cards/index.md'), indexLines.join('\n') + '\n')
writeFileSync(join(ROOT, 'content/cards/coverage-note.md'), coverageLines.join('\n') + '\n')
console.log(`index.md: ${catalog.cards.length} 张卡片`)
console.log('coverage-note.md: 已生成')
