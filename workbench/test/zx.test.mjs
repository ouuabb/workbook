import test from 'node:test'
import assert from 'node:assert/strict'

import { cardHash, createZxClient } from '../coach/zx.mjs'

test('zx 客户端只搜索知识卡片并读取整张卡片', async () => {
  const requests = []
  const fetchImpl = async (url, init) => {
    requests.push({ url, init })
    if (url.includes('/api/resources?')) {
      return new Response(
        JSON.stringify({
          resources: [
            { rid: 'r1', type: 'knowledge-card', name: 'VUE3-1.1.1 setup 是什么', content: 'x'.repeat(400), public: true },
          ],
          total: 1,
        }),
        { status: 200 },
      )
    }
    return new Response(
      JSON.stringify({
        resource: {
          rid: 'r1',
          type: 'knowledge-card',
          name: 'VUE3-1.1.1 setup 是什么',
          content: '完整正文',
          rev: 3,
          public: true,
        },
      }),
      { status: 200 },
    )
  }
  const zx = createZxClient({ baseUrl: 'https://zx.test/', apiKey: 'secret' }, { fetchImpl })

  const cards = await zx.searchCards('ref', 5)
  assert.equal(cards.length, 1)
  assert.equal(cards[0].rid, 'r1')
  assert.equal(cards[0].preview.length, 180)
  assert.match(requests[0].url, /type=knowledge-card/)
  assert.match(requests[0].url, /q=ref/)
  assert.match(requests[0].url, /limit=5/)
  assert.equal(requests[0].init.headers['x-api-key'], 'secret')

  const card = await zx.getCard('r1')
  assert.equal(card.content, '完整正文')
  assert.equal(card.rev, 3)
  assert.equal(requests[1].url, 'https://zx.test/api/resources/r1')
  assert.equal(requests[1].init.headers['x-api-key'], 'secret')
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
