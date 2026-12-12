#!/usr/bin/env node
/**
 * 校验线上 79 张原子卡：公开、标题带编号、五段正文、元数据、1.0 版本。
 *
 * 用法：
 *   ZX_API_KEY=... node scripts/verify-published.mjs
 * 凭据回退：~/.dsh/zx-notes/settings.json。
 *
 * 只读：不创建、不修改任何线上资源。
 */
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const catalog = JSON.parse(readFileSync(join(ROOT, 'content/cards/catalog.json'), 'utf8'))
const rids = JSON.parse(readFileSync(join(ROOT, 'content/cards/rids.json'), 'utf8'))
const LEVELS = new Set(['referenced', 'demonstrated', 'implemented', 'exercised'])
const SECTIONS = ['## 概念', '## 最小示例', '## 边界', '## 项目落点', '## 自测']

function credentials() {
  if (process.env.ZX_API_KEY) {
    return { baseUrl: process.env.ZX_BASE_URL || 'https://cordis.234.wiki', apiKey: process.env.ZX_API_KEY }
  }
  return JSON.parse(readFileSync(join(homedir(), '.dsh/zx-notes/settings.json'), 'utf8'))
}

const { baseUrl, apiKey } = credentials()
const problems = []

async function api(path) {
  const res = await fetch(new URL(path, baseUrl), { headers: { 'X-API-Key': apiKey } })
  const text = await res.text()
  if (!res.ok) throw new Error(`GET ${path} -> ${res.status} ${text.slice(0, 160)}`)
  return JSON.parse(text)
}

let checked = 0
for (const card of catalog.cards) {
  const rid = rids[card.id]
  if (!rid) {
    problems.push(`${card.id} 缺少 rid`)
    continue
  }
  try {
    const [{ resource }, { versions }] = await Promise.all([
      api(`/api/resources/${rid}`),
      api(`/api/cards/${rid}/versions`),
    ])
    const where = `${card.id} ${rid}`
    if (resource.type !== 'knowledge-card') problems.push(`${where}: type=${resource.type}`)
    if (!resource.public) problems.push(`${where}: 不是公开资源`)
    if (resource.name !== `${card.id} ${card.title}`) problems.push(`${where}: 标题「${resource.name}」与目录不一致`)
    for (const section of SECTIONS) {
      if (!resource.content.includes(section)) problems.push(`${where}: 缺少段落 ${section}`)
    }
    if (!Array.isArray(resource.metadata?.project_refs) || resource.metadata.project_refs.length === 0) {
      problems.push(`${where}: project_refs 为空`)
    }
    if (!LEVELS.has(resource.metadata?.coverage_level)) {
      problems.push(`${where}: coverage_level=${resource.metadata?.coverage_level}`)
    }
    const v10 = versions.find((version) => version.label === '1.0')
    if (!v10) problems.push(`${where}: 缺少 1.0 版本`)
    checked += 1
  } catch (error) {
    problems.push(`${card.id} ${rid}: ${error.message}`)
  }
}

console.log(`已检查 ${checked}/${catalog.cards.length} 张卡`)
if (problems.length) {
  console.log(`问题 ${problems.length} 条：`)
  for (const problem of problems) console.log('  - ' + problem)
  process.exitCode = 1
} else {
  console.log('全部通过：公开、编号标题、五段正文、元数据、1.0 版本齐全。')
}
