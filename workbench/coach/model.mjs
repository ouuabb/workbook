import { randomUUID } from 'node:crypto'
import { CoachError } from './errors.mjs'
import { linkAbortSignal, sleepWithSignal } from './signals.mjs'
import { estimateTextTokens } from './tokens.mjs'

const ROLE_OVERHEAD = 4
const MARGIN_TOKENS = 32_768
const MARGIN_ROOM_SHARE = 4
const MIN_REQUEST_TOKENS = 1_024
const DEFAULT_MAX_TOKENS = 8_192
const RETRYABLE_HTTP = new Set([408, 425, 429, 500, 502, 503, 504])
const DEFAULT_RETRY = {
  maxRetries: 5,
  initialDelayMs: 500,
  maxDelayMs: 10_000,
  jitterRatio: 0.1,
}

function hasHeader(headers, name) {
  const target = name.toLowerCase()
  return Object.keys(headers).some((key) => key.toLowerCase() === target)
}

function positiveNumber(value) {
  const number = Number(value)
  return Number.isFinite(number) && number > 0 ? number : undefined
}

function normalizeRetry(input) {
  const source = input && typeof input === 'object' && !Array.isArray(input) ? input : {}
  const maxRetries =
    Number.isSafeInteger(source.maxRetries) && source.maxRetries >= 0
      ? Math.min(source.maxRetries, 10)
      : DEFAULT_RETRY.maxRetries
  const initialDelayMs = positiveNumber(source.initialDelayMs) ?? DEFAULT_RETRY.initialDelayMs
  const maxDelayMs = Math.max(
    positiveNumber(source.maxDelayMs) ?? DEFAULT_RETRY.maxDelayMs,
    initialDelayMs,
  )
  const jitterRatio =
    Number.isFinite(source.jitterRatio) && source.jitterRatio >= 0 && source.jitterRatio <= 1
      ? source.jitterRatio
      : DEFAULT_RETRY.jitterRatio
  return { maxRetries, initialDelayMs, maxDelayMs, jitterRatio }
}

export function fitOutputCap({ messages = [], tools = [], maxTokens, contextWindow } = {}) {
  const configured = positiveNumber(maxTokens)
  const window = positiveNumber(contextWindow)
  if (configured === undefined || window === undefined) return configured
  const inputTokens =
    estimateTextTokens(JSON.stringify({ messages, tools })) + ROLE_OVERHEAD
  const room = window - inputTokens
  const margin = Math.min(MARGIN_TOKENS, room / MARGIN_ROOM_SHARE)
  const fitted = Math.min(configured, Math.floor(room - margin))
  return Math.max(Math.min(MIN_REQUEST_TOKENS, configured), fitted)
}

function retryDelay(retry, retryNumber) {
  const base = Math.min(retry.maxDelayMs, retry.initialDelayMs * 2 ** (retryNumber - 1))
  const jitter = base * retry.jitterRatio * (Math.random() * 2 - 1)
  return Math.max(0, Math.round(base + jitter))
}

class ModelCallFailure extends Error {
  constructor(message, retryable) {
    super(message)
    this.retryable = retryable
  }
}

async function readEventStream(response, onDelta) {
  const body = response.body
  if (!body) throw new ModelCallFailure('模型流式响应缺少正文', true)
  const reader = body.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  let content = ''
  let finishReason = ''
  const toolCalls = new Map()

  const feed = (line) => {
    const trimmed = line.trim()
    if (!trimmed.startsWith('data:')) return
    const payload = trimmed.slice(5).trim()
    if (!payload || payload === '[DONE]') return
    let data
    try {
      data = JSON.parse(payload)
    } catch {
      return
    }
    if (data?.error) {
      const detail = data.error?.message || data.error
      throw new ModelCallFailure(`模型流式响应报错：${String(detail).slice(0, 300)}`, true)
    }
    const choice = data?.choices?.[0]
    if (!choice) return
    if (choice.finish_reason) finishReason = String(choice.finish_reason)
    const delta = choice.delta || {}
    if (typeof delta.content === 'string' && delta.content !== '') {
      content += delta.content
      onDelta(delta.content)
    }
    if (Array.isArray(delta.tool_calls)) {
      for (const part of delta.tool_calls) {
        const index = Number.isInteger(part?.index) ? part.index : toolCalls.size
        const current = toolCalls.get(index) || {
          id: '',
          type: 'function',
          function: { name: '', arguments: '' },
        }
        if (typeof part?.id === 'string' && part.id && !current.id) current.id = part.id
        if (typeof part?.type === 'string' && part.type) current.type = part.type
        if (typeof part?.function?.name === 'string') {
          current.function.name += part.function.name
        }
        if (typeof part?.function?.arguments === 'string') {
          current.function.arguments += part.function.arguments
        }
        toolCalls.set(index, current)
      }
    }
  }

  try {
    while (true) {
      const { value, done } = await reader.read()
      if (done) break
      buffer += decoder.decode(value, { stream: true })
      let newline
      while ((newline = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, newline).replace(/\r$/, '')
        buffer = buffer.slice(newline + 1)
        feed(line)
      }
    }
    buffer += decoder.decode()
    if (buffer.trim()) feed(buffer.replace(/\r$/, ''))
  } finally {
    reader.releaseLock?.()
  }

  const calls = [...toolCalls.entries()]
    .sort(([left], [right]) => left - right)
    .map(([, call]) => call)
  const message = { role: 'assistant', content }
  if (calls.length > 0) message.tool_calls = calls
  if (!content && calls.length === 0 && !finishReason) {
    throw new ModelCallFailure('模型流式响应为空', true)
  }
  return { ...message, finishReason }
}

function parseJsonResponse(raw) {
  if (raw === '') return null
  try {
    return JSON.parse(raw)
  } catch {
    return null
  }
}

export function createModelClient(
  modelConfig,
  { fetchImpl = fetch, sleep = sleepWithSignal } = {},
) {
  const baseUrl = String(modelConfig.baseUrl || '').replace(/\/+$/, '')
  const endpoint = /\/chat\/completions$/.test(baseUrl) ? baseUrl : `${baseUrl}/chat/completions`
  const extraHeaders =
    modelConfig.headers && typeof modelConfig.headers === 'object' && !Array.isArray(modelConfig.headers)
      ? Object.fromEntries(
          Object.entries(modelConfig.headers).filter(([, value]) => typeof value === 'string'),
        )
      : {}
  const maxTokens = positiveNumber(modelConfig.maxTokens) ?? DEFAULT_MAX_TOKENS
  const contextWindow = positiveNumber(modelConfig.contextWindow)
  const retry = normalizeRetry(modelConfig.retry)
  let isOpenCode = false
  try {
    isOpenCode = /(^|\.)opencode\.ai$/i.test(new URL(baseUrl).hostname)
  } catch {
    isOpenCode = false
  }
  const sessionId = randomUUID()

  return async function callModel(
    messages,
    tools = [],
    { timeoutMs = 90000, signal, onDelta } = {},
  ) {
    const streaming = typeof onDelta === 'function'
    const body = {
      model: modelConfig.model,
      messages,
      temperature: 0.2,
      stream: streaming,
      max_tokens: fitOutputCap({ messages, tools, maxTokens, contextWindow }),
    }
    if (tools.length > 0) {
      body.tools = tools
      body.tool_choice = 'auto'
    }
    const headers = {
      'Content-Type': 'application/json',
      accept: streaming ? 'text/event-stream' : 'application/json',
      ...extraHeaders,
    }
    if (isOpenCode && !hasHeader(headers, 'x-opencode-session')) {
      headers['x-opencode-session'] = sessionId
    }
    if (modelConfig.apiKey && !hasHeader(headers, 'authorization')) {
      headers.Authorization = `Bearer ${modelConfig.apiKey}`
    }

    for (let attempt = 0; ; attempt += 1) {
      if (signal?.aborted) throw new CoachError(499, '已取消')
      const link = linkAbortSignal(timeoutMs, signal)
      let emitted = false
      try {
        let response
        try {
          response = await fetchImpl(endpoint, {
            method: 'POST',
            headers,
            body: JSON.stringify(body),
            signal: link.signal,
          })
        } catch (error) {
          if (signal?.aborted) throw new CoachError(499, '已取消')
          const reason = link.timedOut()
            ? '请求超时'
            : error?.name === 'AbortError'
              ? '请求被取消'
              : error?.message || String(error)
          throw new ModelCallFailure(`模型请求失败：${reason}`, true)
        }
        if (!response.ok) {
          const raw = await response.text().catch(() => '')
          const data = parseJsonResponse(raw)
          const detail = data?.error?.message || data?.error || raw
          throw new ModelCallFailure(
            `模型接口返回 HTTP ${response.status}${
              detail ? `：${String(detail).slice(0, 300)}` : ''
            }`,
            RETRYABLE_HTTP.has(response.status),
          )
        }
        const contentType = String(response.headers?.get?.('content-type') || '')
        if (streaming && contentType.includes('text/event-stream')) {
          return await readEventStream(response, (text) => {
            emitted = true
            onDelta(text)
          })
        }
        const raw = await response.text().catch(() => '')
        const data = parseJsonResponse(raw)
        const choice = data?.choices?.[0]
        const message = choice?.message
        if (!message || typeof message !== 'object') {
          throw new ModelCallFailure(
            data === null && raw !== '' ? '模型响应不是合法 JSON' : '模型响应缺少 choices[0].message',
            true,
          )
        }
        return { ...message, finishReason: String(choice?.finish_reason || '') }
      } catch (error) {
        if (signal?.aborted) throw new CoachError(499, '已取消')
        let failure =
          error instanceof ModelCallFailure
            ? error
            : new ModelCallFailure(error?.message || String(error), false)
        if (link.timedOut()) {
          failure = new ModelCallFailure('模型请求失败：请求超时', true)
        }
        if (!failure.retryable || emitted || attempt >= retry.maxRetries) {
          throw new CoachError(502, failure.message)
        }
        await sleep(retryDelay(retry, attempt + 1), signal)
      } finally {
        link.cleanup()
      }
    }
  }
}
