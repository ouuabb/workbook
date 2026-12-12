#!/usr/bin/env node
/**
 * 核对线上容器成员与本地 rids.json 是否一致（只读，不做修改）。
 *
 * 用法：
 *   ZX_API_KEY=... ZX_BASE_URL=https://cordis.234.wiki node scripts/verify-members.mjs [containerId]
 * 默认容器：Vue 3 原子知识卡 211ab532-1c5a-4cb2-ab5e-8c84e605d39d
 *
 * 凭据回退：~/.dsh/zx-notes/settings.json 的 { baseUrl, apiKey }。
 */
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CONTAINER = process.argv[2] || '211ab532-1c5a-4cb2-ab5e-8c84e605d39d'

function credentials() {
  if (process.env.ZX_API_KEY) {
    return { baseUrl: process.env.ZX_BASE_URL || 'https://cordis.234.wiki', apiKey: process.env.ZX_API_KEY }
  }
  const file = join(homedir(), '.dsh/zx-notes/settings.json')
  return JSON.parse(readFileSync(file, 'utf8'))
}

const { baseUrl, apiKey } = credentials()
const rids = JSON.parse(readFileSync(join(ROOT, 'content/cards/rids.json'), 'utf8'))
const notes = JSON.parse(readFileSync(join(ROOT, 'content/cards/notes.json'), 'utf8'))
const NOTE_RID = '874efa73-9a61-4716-b0d3-47dcacb7a1d2'
const EXTRA_RIDS = new Set([NOTE_RID, notes.index, notes.coverage].filter(Boolean))

async function api(path, init = {}) {
  const res = await fetch(new URL(path, baseUrl), {
    ...init,
    headers: { 'X-API-Key': apiKey, 'content-type': 'application/json', ...(init.headers || {}) },
  })
  const text = await res.text()
  let body
  try {
    body = JSON.parse(text)
  } catch {
    body = text
  }
  if (!res.ok) throw new Error(`${init.method || 'GET'} ${path} -> ${res.status} ${text.slice(0, 200)}`)
  return body
}

const { members } = await api(`/api/containers/${CONTAINER}/members`)
const present = new Set(members.map((member) => member.resourceRid))
const want = new Set([...Object.values(rids), ...EXTRA_RIDS])
const missing = [...want].filter((rid) => !present.has(rid))
const extra = [...present].filter((rid) => !want.has(rid))

console.log(`容器成员 ${members.length} 个；本地期望 ${want.size} 个（${Object.keys(rids).length} 张卡 + 说明/索引/覆盖 3 条 note）`)
if (missing.length) {
  console.log(`缺少 ${missing.length} 个：`)
  for (const rid of missing) {
    const id = Object.entries(rids).find(([, value]) => value === rid)?.[0] || 'note'
    console.log(`  - ${id} ${rid}`)
  }
}
if (extra.length) console.log(`多余 ${extra.length} 个：${extra.join(', ')}`)
if (!missing.length && !extra.length) console.log('成员集合一致。')
process.exitCode = missing.length || extra.length ? 1 : 0
