import test from 'node:test'
import assert from 'node:assert/strict'

import { createModelClient } from '../coach/model.mjs'

function makeFetch(requests) {
  return async (url, init) => {
    requests.push({ url, init })
    return new Response(
      JSON.stringify({
        choices: [{ message: { role: 'assistant', content: 'OK' }, finish_reason: 'stop' }],
      }),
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

test('临时失败按有界退避重试，非重试状态立即失败', async () => {
  let calls = 0
  const fetchImpl = async () => {
    calls += 1
    if (calls < 3) {
      return new Response(JSON.stringify({ error: { message: 'busy' } }), { status: 503 })
    }
    return new Response(
      JSON.stringify({
        choices: [{ message: { content: 'OK' }, finish_reason: 'stop' }],
      }),
      { status: 200 },
    )
  }
  const delays = []
  const callModel = createModelClient(
    {
      baseUrl: 'https://api.deepseek.com',
      apiKey: 'k',
      model: 'm',
      retry: { maxRetries: 3, initialDelayMs: 100, maxDelayMs: 1000, jitterRatio: 0 },
    },
    {
      fetchImpl,
      sleep: async (ms) => {
        delays.push(ms)
      },
    },
  )
  const message = await callModel([{ role: 'user', content: 'hi' }])
  assert.equal(calls, 3)
  assert.deepEqual(delays, [100, 200])
  assert.equal(message.content, 'OK')
  assert.equal(message.finishReason, 'stop')

  let authCalls = 0
  const authModel = createModelClient(
    {
      baseUrl: 'https://api.deepseek.com',
      apiKey: 'k',
      model: 'm',
      retry: { maxRetries: 3, initialDelayMs: 100, jitterRatio: 0 },
    },
    {
      fetchImpl: async () => {
        authCalls += 1
        return new Response(JSON.stringify({ error: { message: 'denied' } }), { status: 401 })
      },
      sleep: async () => {
        throw new Error('should not sleep')
      },
    },
  )
  await assert.rejects(() => authModel([{ role: 'user', content: 'hi' }]), /HTTP 401/)
  assert.equal(authCalls, 1)
})

test('重试次数有上限，网络错误也会重试', async () => {
  let calls = 0
  const callModel = createModelClient(
    {
      baseUrl: 'https://api.deepseek.com',
      apiKey: 'k',
      model: 'm',
      retry: { maxRetries: 2, initialDelayMs: 10, maxDelayMs: 20, jitterRatio: 0 },
    },
    {
      fetchImpl: async () => {
        calls += 1
        throw new Error('network down')
      },
      sleep: async () => {},
    },
  )
  await assert.rejects(
    () => callModel([{ role: 'user', content: 'hi' }]),
    /模型请求失败：network down/,
  )
  assert.equal(calls, 3)
})

test('输出上限默认设置并按上下文窗口收缩，finish_reason 回传', async () => {
  const requests = []
  const callModel = createModelClient(
    { baseUrl: 'https://api.deepseek.com', apiKey: 'k', model: 'm' },
    { fetchImpl: makeFetch(requests) },
  )
  await callModel([{ role: 'user', content: 'hi' }])
  assert.equal(JSON.parse(requests[0].init.body).max_tokens, 8192)

  const requests2 = []
  const bounded = createModelClient(
    {
      baseUrl: 'https://api.deepseek.com',
      apiKey: 'k',
      model: 'm',
      maxTokens: 4096,
      contextWindow: 8000,
    },
    { fetchImpl: makeFetch(requests2) },
  )
  const message = await bounded([{ role: 'user', content: 'x'.repeat(40000) }])
  const cap = JSON.parse(requests2[0].init.body).max_tokens
  assert.ok(cap >= 1024 && cap < 4096)
  assert.equal(message.finishReason, 'stop')
})
