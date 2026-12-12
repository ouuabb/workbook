import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'

const ROOT = 'D:/work/code/zx/vue-learning-lab/content/cards/vue2-core'
const CID = 'bad6468f-0bbf-472a-bfac-2ba4678834d9'
const settings = JSON.parse(fs.readFileSync(path.join(os.homedir(), '.dsh/zx-notes/settings.json'), 'utf8'))
const BASE = settings.baseUrl.replace(/\/$/, '')
const KEY = settings.apiKey

const args = process.argv.slice(2)
const limit = Number(args[0] || 0)
const start = Number(args[1] || 0)

function sleep(ms) { return new Promise(r => setTimeout(r, ms)) }

async function api(method, p, body) {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const res = await fetch(BASE + p, {
      method,
      headers: { 'X-API-Key': KEY, 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    })
    const text = await res.text()
    let data
    try { data = text ? JSON.parse(text) : null } catch { data = text }
    if (res.status === 429 || res.status >= 500) {
      console.log(`RETRY ${method} ${p} ${res.status} ${String(text).slice(0, 120)}`)
      await sleep(800 * attempt)
      continue
    }
    return { status: res.status, data }
  }
  throw new Error('retry exhausted ' + method + ' ' + p)
}

function parseCard(file) {
  const raw = fs.readFileSync(file, 'utf8')
  const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/)
  if (!m) throw new Error('bad frontmatter: ' + file)
  const meta = {}
  let listKey = null
  for (const line of m[1].split('\n')) {
    const kv = line.match(/^([a-z_]+):\s*(.*)$/)
    if (kv) {
      const [, k, v] = kv
      if (v === '') { meta[k] = []; listKey = k } else { meta[k] = v; listKey = null }
    } else {
      const item = line.match(/^\s+-\s+(.*)$/)
      if (item && listKey) meta[listKey].push(item[1])
    }
  }
  return { ...meta, body: m[2].trim() }
}

const cardsDir = path.join(ROOT, 'cards')
const files = fs.readdirSync(cardsDir).filter(f => f.endsWith('.md')).sort((a, b) => {
  const pa = a.match(/VUE2-(\d+)\.(\d+)/); const pb = b.match(/VUE2-(\d+)\.(\d+)/)
  return Number(pa[1]) - Number(pb[1]) || Number(pa[2]) - Number(pb[2])
})

const ridsPath = path.join(ROOT, 'rids.json')
let rids = fs.existsSync(ridsPath) ? JSON.parse(fs.readFileSync(ridsPath, 'utf8')) : {}
fs.writeFileSync(ridsPath, JSON.stringify(rids, null, 2) + '\n')

let index = 0
let done = 0
for (const file of files) {
  const card = parseCard(path.join(cardsDir, file))
  if (!card.id || !card.title) throw new Error('missing id/title: ' + file)
  index++
  if (index <= start) continue
  if (limit && done >= limit) break
  if (rids[card.id]) { console.log(`SKIP ${card.id} ${rids[card.id]}`); done++; continue }

  const name = `${card.id} ${card.title}`
  const metadata = {
    project_refs: card.project_refs || [],
    coverage_level: card.coverage_level || 'referenced',
    verification: card.verification || ''
  }
  const created = await api('POST', '/api/resources', {
    type: 'knowledge-card',
    name,
    content: card.body,
    metadata,
    public: true
  })
  if (created.status !== 200 && created.status !== 201) {
    console.log(`FAIL create ${card.id} ${created.status} ${JSON.stringify(created.data).slice(0, 300)}`)
    continue
  }
  const rid = created.data?.resource?.rid || created.data?.resource?.id || created.data?.rid || created.data?.id
  if (!rid) { console.log(`FAIL rid ${card.id} ${JSON.stringify(created.data).slice(0, 300)}`); continue }

  const ver = await api('POST', `/api/cards/${rid}/versions`, { major: 1, minor: 0 })
  const verOk = ver.status === 200 || ver.status === 201
  const mem = await api('POST', `/api/containers/${CID}/members`, { resourceRid: rid, index })
  const memOk = mem.status === 200 || mem.status === 201

  rids[card.id] = rid
  fs.writeFileSync(ridsPath, JSON.stringify(rids, null, 2) + '\n')
  done++
  console.log(`${card.id} rid=${rid} ver=${verOk ? '1.0' : ver.status} member=${memOk ? 'ok' : mem.status} public=${created.data?.resource?.public}`)
  await sleep(120)
}
console.log(`DONE processed=${done} total_rids=${Object.keys(rids).length}/${files.length}`)
