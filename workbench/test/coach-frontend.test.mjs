import test from 'node:test'
import assert from 'node:assert/strict'

import { readNdjson } from '../src/coach-stream.js'
import {
  buildRequestHistory,
  historyStorageKey,
  loadCoachHistory,
  normalizeStoredHistory,
  saveCoachHistory,
} from '../src/coach-history.js'

const encoder = new TextEncoder()

function streamResponse(chunks) {
  const stream = new ReadableStream({
    start(controller) {
      for (const chunk of chunks) controller.enqueue(encoder.encode(chunk))
      controller.close()
    },
  })
  return new Response(stream)
}

test('NDJSON 流跨分片解析并返回最终结果', async () => {
  const response = streamResponse([
    '{"type":"status","text":"查询中"}\n{"type":"delta","text":"你',
    '好"}\n{"type":"reset"}\n{"type":"result","result":{"answer":"好"}}\n',
  ])
  const events = []
  const result = await readNdjson(response, (event) => events.push(event))
  assert.deepEqual(events.map((event) => event.type), ['status', 'delta', 'reset'])
  assert.equal(events[1].text, '你好')
  assert.equal(events[2].type, 'reset')
  assert.equal(result.answer, '好')
})

test('NDJSON error 事件会抛出错误', async () => {
  const response = streamResponse(['{"type":"error","error":"boom"}\n'])
  await assert.rejects(() => readNdjson(response, () => {}), /boom/)
})

test('历史记录持久化、恢复并限制提问上下文条数', () => {
  const store = new Map()
  const storage = {
    getItem: (key) => store.get(key) ?? null,
    setItem: (key, value) => store.set(key, value),
  }
  const key = historyStorageKey({ track: 'vue3-core', slug: 'setup-function' })
  assert.equal(key, 'workbook-workbench:coach:vue3-core/setup-function')

  saveCoachHistory(storage, key, [
    { id: 1, role: 'user', text: 'a', junk: 1 },
    {
      id: 2,
      role: 'assistant',
      text: 'b',
      sources: [{ rid: 'r1' }],
      warnings: ['w'],
      suggestions: ['再展开讲讲'],
    },
    null,
    { id: 3, role: 'system', text: 'x' },
  ])
  const loaded = loadCoachHistory(storage, key)
  assert.equal(loaded.length, 2)
  assert.equal(loaded[0].junk, undefined)
  assert.equal(loaded[1].sources[0].rid, 'r1')
  assert.deepEqual(loaded[1].suggestions, ['再展开讲讲'])

  const history = buildRequestHistory(
    Array.from({ length: 8 }, (_, index) => ({
      role: index % 2 ? 'assistant' : 'user',
      text: `m${index}`,
    })),
    6,
  )
  assert.equal(history.length, 6)
  assert.deepEqual(history[0], { role: 'user', content: 'm2' })
  assert.deepEqual(normalizeStoredHistory('bad'), [])
})
