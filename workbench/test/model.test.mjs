import test from 'node:test'
import assert from 'node:assert/strict'

import { createModelClient } from '../coach/model.mjs'

function makeFetch(requests) {
  return async (url, init) => {
    requests.push({ url, init })
    return new Response(
      JSON.stringify({ choices: [{ message: { role: 'assistant', content: 'OK' } }] }),
      { status: 200 },
    )
  }
}

test('opencode.ai 自动加会话头，同一客户端内保持一致', async () => {
  const requests = []
  const callModel = createModelClient(
    {
      baseUrl: 'https://opencode.ai/inference/go/openai/v1',
      apiKey: 'test-key',
      model: 'deepseek-v4.1-flash',
    },
    { fetchImpl: makeFetch(requests) },
  )
  await callModel([{ role: 'user', content: 'hi' }])
  await callModel([{ role: 'user', content: 'again' }])

  assert.equal(requests.length, 2)
  assert.equal(requests[0].url, 'https://opencode.ai/inference/go/openai/v1/chat/completions')
  const first = requests[0].init.headers['x-opencode-session']
  assert.ok(first)
  assert.equal(requests[1].init.headers['x-opencode-session'], first)
  assert.equal(requests[0].init.headers.Authorization, 'Bearer test-key')
})

test('自定义 headers 生效且可覆盖自动会话头，非 opencode 不加会话头', async () => {
  const requests = []
  const callModel = createModelClient(
    {
      baseUrl: 'https://api.deepseek.com',
      apiKey: 'k',
      model: 'deepseek-chat',
      headers: { 'X-Gateway': 'demo', 'x-opencode-session': 'fixed-session' },
    },
    { fetchImpl: makeFetch(requests) },
  )
  await callModel([{ role: 'user', content: 'hi' }])

  assert.equal(requests[0].url, 'https://api.deepseek.com/chat/completions')
  assert.equal(requests[0].init.headers['X-Gateway'], 'demo')
  assert.equal(requests[0].init.headers['x-opencode-session'], 'fixed-session')

  const requests2 = []
  const callModel2 = createModelClient(
    {
      baseUrl: 'https://opencode.ai/inference/go/openai/v1',
      apiKey: 'k',
      model: 'm',
      headers: { 'x-opencode-session': 'fixed-session' },
    },
    { fetchImpl: makeFetch(requests2) },
  )
  await callModel2([{ role: 'user', content: 'hi' }])
  assert.equal(requests2[0].init.headers['x-opencode-session'], 'fixed-session')
})

test('非 opencode 地址不会自动添加会话头', async () => {
  const requests = []
  const callModel = createModelClient(
    { baseUrl: 'https://api.deepseek.com', apiKey: 'k', model: 'deepseek-chat' },
    { fetchImpl: makeFetch(requests) },
  )
  await callModel([{ role: 'user', content: 'hi' }])
  assert.equal(requests[0].init.headers['x-opencode-session'], undefined)
})
