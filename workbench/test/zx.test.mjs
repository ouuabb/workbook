import test from 'node:test'
import assert from 'node:assert/strict'

import { cardHash, createZxClient } from '../coach/zx.mjs'

const cardResource = {
  rid: 'r1',
  type: 'knowledge-card',
  name: 'VUE3-1.1.1 setup 是什么',
  content: '完整正文',
  rev: 3,
  public: true,
}

test('zx 客户端优先用摘要接口搜索知识卡片并读取整张卡片', async () => {
  const requests = []
  const fetchImpl = async (url, init) => {
    requests.push({ url, init })
    if (url.includes('/api/search?')) {
      return new Response(
        JSON.stringify({
          results: [
            {
              rid: 'r1',
              type: 'knowledge-card',
              name: 'VUE3-1.1.1 setup 是什么',
              snippet: 'ref 相关摘要',
              public: true,
              updatedAt: 1,
            },
            {
              rid: 'n1',
              type: 'note',
              name: 'ref 笔记',
              snippet: '非卡片要过滤',
              public: true,
            },
          ],
        }),
        { status: 200 },
      )
    }
    if (url.includes('/api/resources/')) {
      return new Response(JSON.stringify({ resource: cardResource }), { status: 200 })
    }
    throw new Error(`unexpected ${url}`)
  }
  const zx = createZxClient({ baseUrl: 'https://zx.test/', apiKey: 'secret' }, { fetchImpl })

  const cards = await zx.searchCards('ref', 5)
  assert.equal(cards.length, 1)
  assert.equal(cards[0].rid, 'r1')
  assert.equal(cards[0].preview, 'ref 相关摘要')
  const searchUrl = new URL(requests[0].url)
  assert.equal(searchUrl.origin + searchUrl.pathname, 'https://zx.test/api/search')
  assert.equal(searchUrl.searchParams.get('q'), 'ref')
  assert.equal(searchUrl.searchParams.get('limit'), '25')
  assert.equal(requests[0].init.headers['x-api-key'], 'secret')

  const card = await zx.getCard('r1')
  assert.equal(card.content, '完整正文')
  assert.equal(card.rev, 3)
  assert.equal(requests[1].url, 'https://zx.test/api/resources/r1')
  assert.equal(requests[1].init.headers['x-api-key'], 'secret')
})

test('摘要搜索不可用时回退到资源列表搜索', async () => {
  const requests = []
  const fetchImpl = async (url, init) => {
    requests.push({ url, init })
    if (url.includes('/api/search?')) {
      return new Response(JSON.stringify({ error: 'forbidden' }), { status: 403 })
    }
    if (url.includes('/api/resources?')) {
      return new Response(
        JSON.stringify({
          resources: [
            { ...cardResource, content: 'x'.repeat(400) },
          ],
          total: 1,
        }),
        { status: 200 },
      )
    }
    throw new Error(`unexpected ${url}`)
  }
  const zx = createZxClient({ baseUrl: 'https://zx.test', apiKey: 'k' }, { fetchImpl })
  const cards = await zx.searchCards('ref', 5)
  assert.equal(cards.length, 1)
  assert.equal(cards[0].preview.length, 180)
  assert.equal(requests.length, 2)
  assert.match(requests[0].url, /\/api\/search\?/)
  const listUrl = new URL(requests[1].url)
  assert.equal(listUrl.pathname, '/api/resources')
  assert.equal(listUrl.searchParams.get('type'), 'knowledge-card')
  assert.equal(listUrl.searchParams.get('limit'), '5')
})

test('zx 接口报错时抛出带状态码的错误', async () => {
  const fetchImpl = async () =>
    new Response(JSON.stringify({ error: 'forbidden' }), { status: 403 })
  const zx = createZxClient({ baseUrl: 'https://zx.test', apiKey: 'bad' }, { fetchImpl })
  await assert.rejects(
    () => zx.getCard('r1'),
    (error) => error.status === 502 && /HTTP 403：forbidden/.test(error.message),
  )
})

test('cardHash 与清单快照算法一致', () => {
  assert.match(cardHash('name', 'content'), /^sha256:[0-9a-f]{64}$/)
  assert.notEqual(cardHash('name', 'content'), cardHash('name', 'content2'))
})

test('relations both 分别查询出边和入边并去重', async () => {
  const requests = []
  const outgoing = { fromRid: 'r1', toRid: 'r2', type: 'references' }
  const incoming = { fromRid: 'r3', toRid: 'r1', type: 'references' }
  const duplicate = { fromRid: 'r1', toRid: 'r2', type: 'references' }
  const fetchImpl = async (url) => {
    const parsed = new URL(url)
    requests.push(parsed)
    const data =
      parsed.searchParams.get('dir') === 'in'
        ? { relations: [incoming, duplicate] }
        : { relations: [outgoing] }
    return new Response(JSON.stringify(data), { status: 200 })
  }
  const zx = createZxClient({ baseUrl: 'https://zx.test', apiKey: 'k' }, { fetchImpl })

  const relations = await zx.relations('r1', 'both')
  assert.deepEqual(
    requests.map((request) => request.searchParams.get('dir')),
    ['out', 'in'],
  )
  assert.deepEqual(relations, [outgoing, incoming])

  await zx.relations('r1', 'in')
  assert.equal(requests.at(-1).searchParams.get('dir'), 'in')
})

test('zx 读取结果按共享缓存 TTL 复用，过期后重新请求', async () => {
  let calls = 0
  const fetchImpl = async () => {
    calls += 1
    return new Response(JSON.stringify({ resource: cardResource }), { status: 200 })
  }
  const cache = new Map()
  let clock = 1000
  const zx = createZxClient(
    { baseUrl: 'https://zx.test', apiKey: 'k' },
    { fetchImpl, cache, now: () => clock, cacheTtlMs: 100 },
  )
  await zx.getCard('r1')
  await zx.getCard('r1')
  assert.equal(calls, 1)
  clock = 1200
  await zx.getCard('r1')
  assert.equal(calls, 2)
})

test('zx 临时错误会重试，结果复用同一返回值', async () => {
  let calls = 0
  const fetchImpl = async () => {
    calls += 1
    if (calls === 1) {
      return new Response(JSON.stringify({ error: 'busy' }), { status: 503 })
    }
    return new Response(JSON.stringify({ resource: cardResource }), { status: 200 })
  }
  const zx = createZxClient(
    { baseUrl: 'https://zx.test', apiKey: 'k' },
    { fetchImpl, sleep: async () => {} },
  )
  const card = await zx.getCard('r1')
  assert.equal(calls, 2)
  assert.equal(card.content, '完整正文')
})
