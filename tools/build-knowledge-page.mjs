#!/usr/bin/env node
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadKnowledgeIndexes, renderKnowledgePage } from './knowledge-index-lib.mjs'

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const manifest = JSON.parse(await readFile(path.join(repoRoot, 'manifest', 'exercises.json'), 'utf8'))
const { entries, items, errors } = await loadKnowledgeIndexes(repoRoot, manifest)

if (errors.length > 0) {
  for (const failure of errors) {
    const file = path.relative(repoRoot, failure.file).replaceAll('\\', '/')
    console.error(`${file}`)
    for (const message of failure.messages) console.error(`  - ${message}`)
  }
  console.error(`无法生成知识点索引页：知识索引检查未通过（${errors.length} 个练习有问题）。`)
  process.exit(1)
}
if (items.length !== entries.length) {
  console.error(`无法生成知识点索引页：应有 ${entries.length} 条，只有 ${items.length} 条。`)
  process.exit(1)
}

const html = renderKnowledgePage(manifest, items)
await mkdir(path.join(repoRoot, 'site'), { recursive: true })
await writeFile(path.join(repoRoot, 'site', 'knowledge.html'), html, 'utf8')
console.log(`知识点索引页已生成：site/knowledge.html（${items.length} 条知识点）。`)
