#!/usr/bin/env node
/**
 * 合并卡片代理写出的 pushed-g*.json，生成 content/cards/rids.json。
 *
 * 用法：node scripts/merge-rids.mjs
 * 输出：content/cards/rids.json（{ "VUE3-1.1.1": "<rid>" }）
 *      缺卡、重复 rid、目录外编号时报错并 exit 1。
 */
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = join(fileURLToPath(new URL('.', import.meta.url)), '..')
const dir = join(ROOT, 'content/cards')
const catalog = JSON.parse(readFileSync(join(dir, 'catalog.json'), 'utf8'))
const ids = new Set(catalog.cards.map((card) => card.id))
const rids = {}
const dup = []

for (const file of readdirSync(dir).filter((f) => /^pushed-g\d+\.json$/.test(f)).sort()) {
  const list = JSON.parse(readFileSync(join(dir, file), 'utf8'))
  for (const { id, rid } of list) {
    if (!ids.has(id)) {
      console.error(`${file}: 目录外编号 ${id}`)
      process.exitCode = 1
      continue
    }
    if (rids[id] && rids[id] !== rid) dup.push(`${id}: ${rids[id]} vs ${rid} (${file})`)
    rids[id] = rid
  }
}

const missing = catalog.cards.filter((card) => !rids[card.id]).map((card) => card.id)
const extra = Object.keys(rids).filter((id) => !ids.has(id))

writeFileSync(join(dir, 'rids.json'), JSON.stringify(rids, null, 2) + '\n')
console.log(`合并 ${Object.keys(rids).length}/${catalog.cards.length} 张卡片 rid`)
if (dup.length) console.error('重复编号：\n' + dup.join('\n'))
if (missing.length) console.error(`缺卡 ${missing.length}：${missing.join(', ')}`)
if (extra.length) console.error(`多余编号：${extra.join(', ')}`)
if (missing.length || dup.length || extra.length) process.exitCode = 1
else console.log('rids.json 完整，可以生成索引与覆盖表')
