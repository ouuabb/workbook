#!/usr/bin/env node
/**
 * 把 content/cards/index.md、coverage-note.md 发布为两条公开 note，并加入新容器。
 *
 * 用法：
 *   node scripts/publish-notes.mjs          # 新建或更新（rid 记录在 content/cards/notes.json）
 *   ZX_API_KEY=... node scripts/publish-notes.mjs
 * 凭据回退：~/.dsh/zx-notes/settings.json。
 *
 * 幂等：notes.json 里已有 rid 时走 PUT 更新正文，不重复建资源；成员已存在时 409 视为成功。
 */
import { readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { homedir } from 'node:os'
import { fileURLToPath } from 'node:url'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const CONTAINER = '211ab532-1c5a-4cb2-ab5e-8c84e605d39d'

function credentials() {
  if (process.env.ZX_API_KEY) {
    return { baseUrl: process.env.ZX_BASE_URL || 'https://cordis.234.wiki', apiKey: process.env.ZX_API_KEY }
  }
  return JSON.parse(readFileSync(join(homedir(), '.dsh/zx-notes/settings.json'), 'utf8'))
}

const { baseUrl, apiKey } = credentials()
const notesPath = join(ROOT, 'content/cards/notes.json')
const known = existsSync(notesPath) ? JSON.parse(readFileSync(notesPath, 'utf8')) : {}

async function api(path, { method = 'GET', body } = {}) {
  const res = await fetch(new URL(path, baseUrl), {
    method,
    headers: { 'X-API-Key': apiKey, 'content-type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  const text = await res.text()
  let parsed
  try {
    parsed = JSON.parse(text)
  } catch {
    parsed = text
  }
  return { status: res.status, body: parsed, text }
}

const drafts = [
  {
    key: 'index',
    name: 'Vue 3 原子知识卡 · 总索引',
    file: join(ROOT, 'content/cards/index.md'),
  },
  {
    key: 'coverage',
    name: 'Vue 3 原子知识卡 · 项目覆盖表',
    file: join(ROOT, 'content/cards/coverage-note.md'),
  },
]

let failures = 0
for (const draft of drafts) {
  const content = readFileSync(draft.file, 'utf8')
  const rid = known[draft.key]

  if (!rid) {
    const created = await api('/api/resources', {
      method: 'POST',
      body: { type: 'note', name: draft.name, content, public: true },
    })
    if (created.status !== 201) {
      console.error(`${draft.key}: 创建失败 ${created.status} ${created.text.slice(0, 160)}`)
      failures += 1
      continue
    }
    known[draft.key] = created.body.resource.rid
    writeFileSync(notesPath, JSON.stringify(known, null, 2) + '\n')
    console.log(`${draft.key}: 创建 ${known[draft.key]}`)
  } else {
    const updated = await api(`/api/resources/${rid}`, { method: 'PUT', body: { content } })
    if (updated.status !== 200) {
      console.error(`${draft.key}: 更新失败 ${updated.status} ${updated.text.slice(0, 160)}`)
      failures += 1
      continue
    }
    console.log(`${draft.key}: 更新 ${rid}`)
  }

  const member = await api(`/api/containers/${CONTAINER}/members`, {
    method: 'POST',
    body: { resourceRid: known[draft.key] },
  })
  if (![200, 201, 409].includes(member.status)) {
    console.error(`${draft.key}: 入容器失败 ${member.status} ${member.text.slice(0, 160)}`)
    failures += 1
  }
}

const finalRids = known
if (finalRids.index && finalRids.coverage) {
  console.log(`总索引 ${finalRids.index}`)
  console.log(`覆盖表 ${finalRids.coverage}`)
}
process.exitCode = failures ? 1 : 0
