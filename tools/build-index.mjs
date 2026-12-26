#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(await readFile(path.join(repoRoot, 'manifest', 'exercises.json'), 'utf8'))

const trackOrder = ['vue3-nav', 'vue3-core', 'vue3-recitation', 'vue-router4', 'pinia', 'vue2-core', 'vue-router3', 'vuex', 'javascript']
const orderedTracks = [
  ...trackOrder,
  ...manifest.exercises.map((entry) => entry.track).filter((track) => !trackOrder.includes(track)),
]
const uniqueTracks = [...new Set(orderedTracks)]

const escapeCell = (value) => String(value).replaceAll('|', '\\|')
const lines = [
  '# 单点练习索引',
  '',
  '> 自动生成，不要手改；运行 `npm run index` 重新生成。',
  '',
  `当前共 ${manifest.exercises.filter((entry) => entry.status === 'active').length} 个 active 练习。`,
  '',
]

for (const track of uniqueTracks) {
  const entries = manifest.exercises
    .filter((entry) => entry.track === track && entry.status === 'active')
    .sort((left, right) => Number(left.order) - Number(right.order))
  if (entries.length === 0) continue

  lines.push(`## ${track}`, '')
  lines.push('| 序号 | 知识卡 | 阶段 | 练习 |')
  lines.push('| --- | --- | --- | --- |')
  for (const entry of entries) {
    const cardUrl = `${manifest.cardBaseUrl.replace(/\/$/, '')}/${entry.cardRid}`
    const exercisePath = `tracks/${entry.track}/stages/${entry.stage}/${entry.dir || entry.slug}/README.md`
    lines.push(
      `| ${entry.order} | [${escapeCell(`${entry.cardNumber} ${entry.cardTitle}`)}](${cardUrl}) | ${escapeCell(entry.stage)} | [${escapeCell(entry.slug)}](${exercisePath}) |`,
    )
  }
  lines.push('')
}

await writeFile(path.join(repoRoot, 'INDEX.md'), `${lines.join('\n')}\n`, 'utf8')
console.log(`已生成 INDEX.md：${manifest.exercises.filter((entry) => entry.status === 'active').length} 个 active 练习。`)
