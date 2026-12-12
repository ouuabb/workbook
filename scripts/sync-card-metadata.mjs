#!/usr/bin/env node
/**
 * 用 content/cards/coverage.json 回填每张卡的 metadata.project_refs 与 coverage_level。
 *
 * 用法：
 *   node scripts/sync-card-metadata.mjs --dry   # 只打印差异
 *   node scripts/sync-card-metadata.mjs         # 实际 PUT 更新
 * 凭据回退：~/.dsh/zx-notes/settings.json。
 *
 * 规则：project_refs = 四套项目里该卡全部标记文件（去重、排序）；
 *       coverage_level = 四套项目中的最高级（exercised > implemented > demonstrated > referenced）。
 */
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DRY = process.argv.includes('--dry')

function credentials() {
  if (process.env.ZX_API_KEY) {
    return { baseUrl: process.env.ZX_BASE_URL || 'https://cordis.234.wiki', apiKey: process.env.ZX_API_KEY }
  }
  return JSON.parse(readFileSync(join(homedir(), '.dsh/zx-notes/settings.json'), 'utf8'))
}

const { baseUrl, apiKey } = credentials()
const catalog = JSON.parse(readFileSync(join(ROOT, 'content/cards/catalog.json'), 'utf8'))
const rids = JSON.parse(readFileSync(join(ROOT, 'content/cards/rids.json'), 'utf8'))
const coverage = JSON.parse(readFileSync(join(ROOT, 'content/cards/coverage.json'), 'utf8'))

const LEVELS = ['referenced', 'demonstrated', 'implemented', 'exercised']
const rank = (level) => LEVELS.indexOf(level)

async function api(path, init = {}) {
  const res = await fetch(new URL(path, baseUrl), {
    ...init,
    headers: { 'X-API-Key': apiKey, 'content-type': 'application/json', ...(init.headers || {}) },
    body: init.body ? JSON.stringify(init.body) : undefined,
  })
  const text = await res.text()
  if (!res.ok) throw new Error(`${init.method || 'GET'} ${path} -> ${res.status} ${text.slice(0, 160)}`)
  return JSON.parse(text)
}

let changed = 0
let unchanged = 0
const failed = []

for (const card of catalog.cards) {
  const rid = rids[card.id]
  const entry = coverage.matrix?.[card.id]
  if (!rid || !entry) {
    failed.push(`${card.id}: 缺少 rid 或覆盖数据`)
    continue
  }
  const refs = [...new Set(Object.values(entry.projects).flatMap((cell) => cell.refs || []))].sort()
  const level = Object.values(entry.projects)
    .map((cell) => cell.level)
    .filter(Boolean)
    .sort((a, b) => rank(b) - rank(a))[0]

  const { resource } = await api(`/api/resources/${rid}`)
  const metadata = resource.metadata || {}
  const same =
    JSON.stringify(metadata.project_refs) === JSON.stringify(refs) && metadata.coverage_level === level
  if (same) {
    unchanged += 1
    continue
  }
  console.log(
    `${DRY ? '[dry] ' : ''}${card.id}: ${metadata.coverage_level || '空'} -> ${level}，refs ${(metadata.project_refs || []).length} -> ${refs.length}`,
  )
  if (DRY) {
    changed += 1
    continue
  }
  try {
    // PUT /api/resources/:rid 要求提交完整资源体，只传 metadata 会返回 invalid json。
    await api(`/api/resources/${rid}`, {
      method: 'PUT',
      body: {
        type: resource.type,
        name: resource.name,
        content: resource.content,
        locationKind: resource.locationKind,
        location: resource.location,
        metadata: { ...metadata, project_refs: refs, coverage_level: level },
        custom: resource.custom,
        public: resource.public,
      },
    })
    changed += 1
  } catch (error) {
    failed.push(`${card.id}: ${error.message}`)
  }
}

console.log(`\n${DRY ? '将更新' : '已更新'} ${changed} 张，无需改动 ${unchanged} 张`)
if (failed.length) {
  console.log(`失败 ${failed.length} 条：`)
  for (const item of failed) console.log('  - ' + item)
  process.exitCode = 1
}
