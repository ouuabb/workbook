import { randomUUID } from 'node:crypto'
import { CoachError } from './errors.mjs'

function hasHeader(headers, name) {
  const target = name.toLowerCase()
  return Object.keys(headers).some((key) => key.toLowerCase() === target)
}

export function createModelClient(modelConfig, { fetchImpl = fetch } = {}) {
  const baseUrl = String(modelConfig.baseUrl || '').replace(/\/+$/, '')
  const endpoint = /\/chat\/completions$/.test(baseUrl) ? baseUrl : `${baseUrl}/chat/completions`
  const extraHeaders =
    modelConfig.headers && typeof modelConfig.headers === 'object' && !Array.isArray(modelConfig.headers)
      ? Object.fromEntries(
          Object.entries(modelConfig.headers).filter(([, value]) => typeof value === 'string'),
        )
      : {}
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

    let response
    try {
      response = await fetchImpl(endpoint, {
        method: 'POST',
        headers,
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(timeoutMs),
      })
    } catch (error) {
      const reason = error?.name === 'TimeoutError' ? '请求超时' : error?.message || String(error)
      throw new CoachError(502, `模型请求失败：${reason}`)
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
      throw new CoachError(
        502,
        `模型接口返回 HTTP ${response.status}${detail ? `：${String(detail).slice(0, 300)}` : ''}`,
      )
    }
    const message = data?.choices?.[0]?.message
    if (!message || typeof message !== 'object') {
      throw new CoachError(502, '模型响应缺少 choices[0].message')
    }
    return message
  }
}
