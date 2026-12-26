#!/usr/bin/env node
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadKnowledgeIndexes } from './knowledge-index-lib.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(await readFile(path.join(repoRoot, 'manifest', 'exercises.json'), 'utf8'))

const args = process.argv.slice(2)
const trackIndex = args.indexOf('--track')
const chunkIndex = args.indexOf('--chunk')
let track
let cardNumbers
if (chunkIndex !== -1) {
  const chunkFile = args[chunkIndex + 1]
  if (!chunkFile) {
    console.error('用法：npm run check:knowledge -- [--track <track>] [--chunk <chunk.json>]')
    process.exit(2)
  }
  const chunk = JSON.parse(await readFile(chunkFile, 'utf8'))
  if (!Array.isArray(chunk.cards)) {
    console.error(`chunk 文件缺少 cards 数组：${chunkFile}`)
    process.exit(2)
  }
  cardNumbers = chunk.cards.map((card) => card.cardNumber)
}
if (trackIndex !== -1) {
  track = args[trackIndex + 1]
  if (!track) {
    console.error('用法：npm run check:knowledge -- [--track <track>] [--chunk <chunk.json>]')
    process.exit(2)
  }
  if (!manifest.exercises.some((entry) => entry.track === track)) {
    console.error(`未知的线：${track}`)
    process.exit(2)
  }
}

const { entries, items, errors } = await loadKnowledgeIndexes(repoRoot, manifest, { track, cardNumbers })
if (errors.length > 0) {
  for (const failure of errors) {
    const file = path.relative(repoRoot, failure.file).replaceAll('\\', '/')
    console.error(`${file}`)
    for (const message of failure.messages) console.error(`  - ${message}`)
  }
  console.error(`知识索引检查失败：${errors.length} 个练习有问题，共 ${items.length}/${entries.length} 个练习已有有效索引。`)
  process.exit(1)
}

const knowledgeCount = items.reduce(
  (total, item) => total + (item.bullets.length || item.blocks.length),
  0,
)
console.log(`知识索引检查通过：${entries.length} 个练习，${knowledgeCount} 条知识点。`)
