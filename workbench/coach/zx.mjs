import { createHash } from 'node:crypto'
import { CoachError } from './errors.mjs'
import { linkAbortSignal, sleepWithSignal } from './signals.mjs'

const RETRYABLE_HTTP = new Set([408, 425, 429, 500, 502, 503, 504])
const ZX_RETRY = { maxRetries: 2, initialDelayMs: 300, maxDelayMs: 2000, jitterRatio: 0.1 }
const DEFAULT_CACHE_TTL_MS = 60_000
const MAX_CACHE_ENTRIES = 500

export function cardHash(name, content) {
  return `sha256:${createHash('sha256').update(`${name}\n${content}`).digest('hex')}`
}

function retryDelay(attempt) {
  const base = Math.min(ZX_RETRY.maxDelayMs, ZX_RETRY.initialDelayMs * 2 ** (attempt - 1))
  const jitter = base * ZX_RETRY.jitterRatio * (Math.random() * 2 - 1)
  return Math.max(0, Math.round(base + jitter))
}

export function createZxClient(
  zxConfig,
  {
    fetchImpl = fetch,
    signal,
    now = Date.now,
    cache = null,
    cacheTtlMs = DEFAULT_CACHE_TTL_MS,
    sleep = sleepWithSignal,
  } = {},
) {
  const baseUrl = String(zxConfig.baseUrl || '').replace(/\/+$/, '')
  if (!baseUrl) throw new CoachError(503, '未配置 zx 地址，无法读取知识卡')
  const cacheScope = `${baseUrl}\n${zxConfig.apiKey || ''}`

  async function cached(key, load) {
    if (!cache) return load()
    const cacheKey = `${cacheScope}\n${key}`
    const hit = cache.get(cacheKey)
    if (hit && hit.expiresAt > now()) return hit.value
    if (hit) cache.delete(cacheKey)
    const value = await load()
    cache.set(cacheKey, { value, expiresAt: now() + cacheTtlMs })
    while (cache.size > MAX_CACHE_ENTRIES) {
      const oldest = cache.keys().next().value
      if (oldest === undefined) break
      cache.delete(oldest)
    }
    return value
  }

  async function get(pathname) {
    for (let attempt = 0; ; attempt += 1) {
      if (signal?.aborted) throw new CoachError(499, '已取消')
      const link = linkAbortSignal(20000, signal)
      try {
        let response
        try {
          response = await fetchImpl(`${baseUrl}${pathname}`, {
            headers: { accept: 'application/json', 'x-api-key': zxConfig.apiKey || '' },
            signal: link.signal,
          })
        } catch (error) {
          if (signal?.aborted) throw new CoachError(499, '已取消')
          const reason = link.timedOut() ? '请求超时' : error?.message || String(error)
          const failure = new CoachError(502, `连接 zx 失败：${reason}`)
          failure.retryable = true
          throw failure
        }
        const raw = await response.text().catch(() => '')
        let data = null
        try {
          data = raw === '' ? null : JSON.parse(raw)
        } catch {
          data = null
        }
        if (!response.ok) {
          const detail = typeof data?.error === 'string' ? `：${data.error}` : ''
          const route = pathname.split('?')[0]
          const failure = new CoachError(502, `zx 接口 ${route} 返回 HTTP ${response.status}${detail}`)
          failure.remoteStatus = response.status
          failure.retryable = RETRYABLE_HTTP.has(response.status)
          throw failure
        }
        return data
      } catch (error) {
        if (error?.status === 499 || signal?.aborted) throw new CoachError(499, '已取消')
        let failure =
          error instanceof CoachError ? error : new CoachError(502, error?.message || String(error))
        if (link.timedOut()) {
          failure = new CoachError(502, '连接 zx 失败：请求超时')
          failure.retryable = true
        }
        if (!failure.retryable || attempt >= ZX_RETRY.maxRetries) throw failure
        await sleep(retryDelay(attempt + 1), signal)
      } finally {
        link.cleanup()
      }
    }
  }

  async function getCard(rid) {
    return cached(`card:${rid}`, async () => {
      const data = await get(`/api/resources/${encodeURIComponent(rid)}`)
      const resource = data?.resource
      if (!resource || typeof resource.rid !== 'string') {
        throw new CoachError(502, 'zx 卡片响应结构不完整')
      }
      return {
        rid: resource.rid,
        type: resource.type,
        name: resource.name,
        content: typeof resource.content === 'string' ? resource.content : '',
        rev: resource.rev,
        public: resource.public === true,
        updatedAt: resource.updatedAt,
      }
    })
  }

  async function searchCards(query, limit = 8) {
    const count = Math.min(Math.max(Number(limit) || 8, 1), 10)
    return cached(`search:${query}:${count}`, async () => {
      try {
        const params = new URLSearchParams({
          q: query,
          limit: String(Math.min(50, Math.max(20, count * 5))),
        })
        const data = await get(`/api/search?${params.toString()}`)
        if (!Array.isArray(data?.results)) {
          throw new CoachError(502, 'zx 搜索响应格式异常：缺少 results 数组')
        }
        const cards = data.results
          .filter((item) => item?.type === 'knowledge-card')
          .slice(0, count)
          .map((item) => ({
            rid: item.rid,
            name: item.name,
            type: item.type,
            public: item.public === true,
            updatedAt: item.updatedAt,
            preview: String(item.snippet || '').slice(0, 180),
          }))
        if (cards.length > 0) return cards
        if (data.results.length > 0) throw new CoachError(502, 'zx 搜索未返回知识卡片候选')
      } catch (error) {
        if (error?.status === 499) throw error
      }
      const params = new URLSearchParams({
        q: query,
        type: 'knowledge-card',
        limit: String(count),
        offset: '0',
      })
      const data = await get(`/api/resources?${params.toString()}`)
      if (!Array.isArray(data?.resources)) {
        throw new CoachError(502, 'zx 搜索响应格式异常：缺少 resources 数组')
      }
      return data.resources.slice(0, count).map((resource) => {
        const content = typeof resource.content === 'string' ? resource.content : ''
        return {
          rid: resource.rid,
          name: resource.name,
          type: resource.type,
          public: resource.public === true,
          updatedAt: resource.updatedAt,
          contentLength: content.length,
          preview: content.slice(0, 180),
        }
      })
    })
  }

  async function relations(rid, dir = 'both', limit = 30) {
    const direction = ['out', 'in', 'both'].includes(dir) ? dir : 'both'
    return cached(`relations:${rid}:${direction}:${limit}`, async () => {
      const directions = direction === 'both' ? ['out', 'in'] : [direction]
      const relations = []
      const seen = new Set()
      for (const current of directions) {
        const params = new URLSearchParams({
          rid,
          dir: current,
          limit: String(limit),
          offset: '0',
        })
        const data = await get(`/api/relations?${params.toString()}`)
        if (!Array.isArray(data?.relations)) {
          throw new CoachError(502, 'zx 关系响应格式异常：缺少 relations 数组')
        }
        for (const relation of data.relations) {
          const item = {
            fromRid: relation.fromRid,
            toRid: relation.toRid,
            type: relation.type,
          }
          const key = `${item.fromRid}\u0000${item.type}\u0000${item.toRid}`
          if (seen.has(key)) continue
          seen.add(key)
          relations.push(item)
        }
      }
      return relations
    })
  }

  return { baseUrl, getCard, searchCards, relations }
}
