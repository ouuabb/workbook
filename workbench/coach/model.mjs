import { randomUUID } from 'node:crypto'
import { CoachError } from './errors.mjs'

const CHARS_PER_TOKEN = 4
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
    Math.ceil(JSON.stringify({ messages, tools }).length / CHARS_PER_TOKEN) + ROLE_OVERHEAD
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

export function createModelClient(
  modelConfig,
  { fetchImpl = fetch, sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms)) } = {},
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

  return async function callModel(messages, tools = [], { timeoutMs = 90000 } = {}) {
    const body = {
      model: modelConfig.model,
      messages,
      temperature: 0.2,
      stream: false,
      max_tokens: fitOutputCap({ messages, tools, maxTokens, contextWindow }),
    }
    if (tools.length > 0) {
      body.tools = tools
      body.tool_choice = 'auto'
    }
    const headers = {
      'Content-Type': 'application/json',
      accept: 'application/json',
      ...extraHeaders,
    }
    if (isOpenCode && !hasHeader(headers, 'x-opencode-session')) {
      headers['x-opencode-session'] = sessionId
    }
    if (modelConfig.apiKey && !hasHeader(headers, 'authorization')) {
      headers.Authorization = `Bearer ${modelConfig.apiKey}`
    }

    for (let attempt = 0; ; attempt += 1) {
      try {
        let response
        try {
          response = await fetchImpl(endpoint, {
            method: 'POST',
            headers,
            body: JSON.stringify(body),
            signal: AbortSignal.timeout(timeoutMs),
          })
        } catch (error) {
          const reason =
            error?.name === 'TimeoutError'
              ? '请求超时'
              : error?.name === 'AbortError'
                ? '请求被取消'
                : error?.message || String(error)
          throw new ModelCallFailure(`模型请求失败：${reason}`, true)
        }
        const raw = await response.text().catch(() => '')
        let data = null
        try {
          data = raw === '' ? null : JSON.parse(raw)
        } catch {
          data = null
        }
        if (!response.ok) {
          const detail = data?.error?.message || data?.error || raw
          throw new ModelCallFailure(
            `模型接口返回 HTTP ${response.status}${
              detail ? `：${String(detail).slice(0, 300)}` : ''
            }`,
            RETRYABLE_HTTP.has(response.status),
          )
        }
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
        const failure =
          error instanceof ModelCallFailure
            ? error
            : new ModelCallFailure(error?.message || String(error), false)
        if (!failure.retryable || attempt >= retry.maxRetries) {
          throw new CoachError(502, failure.message)
        }
        await sleep(retryDelay(retry, attempt + 1))
      }
    }
  }
}
