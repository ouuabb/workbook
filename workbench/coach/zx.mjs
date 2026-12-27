import { createHash } from 'node:crypto'
import { CoachError } from './errors.mjs'

export function cardHash(name, content) {
  return `sha256:${createHash('sha256').update(`${name}\n${content}`).digest('hex')}`
}

export function createZxClient(zxConfig, { fetchImpl = fetch } = {}) {
  const baseUrl = String(zxConfig.baseUrl || '').replace(/\/+$/, '')
  if (!baseUrl) throw new CoachError(503, '未配置 zx 地址，无法读取知识卡')

  async function get(pathname) {
    let response
    try {
      response = await fetchImpl(`${baseUrl}${pathname}`, {
        headers: { accept: 'application/json', 'x-api-key': zxConfig.apiKey || '' },
        signal: AbortSignal.timeout(20000),
      })
    } catch (error) {
      const reason = error?.name === 'TimeoutError' ? '请求超时' : error?.message || String(error)
      throw new CoachError(502, `连接 zx 失败：${reason}`)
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
      throw new CoachError(502, `zx 接口 ${route} 返回 HTTP ${response.status}${detail}`)
    }
    return data
  }

  async function getCard(rid) {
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
  }

  async function searchCards(query, limit = 8) {
    const params = new URLSearchParams({
      q: query,
      type: 'knowledge-card',
      limit: String(limit),
      offset: '0',
    })
    const data = await get(`/api/resources?${params.toString()}`)
    if (!Array.isArray(data?.resources)) {
      throw new CoachError(502, 'zx 搜索响应格式异常：缺少 resources 数组')
    }
    return data.resources.map((resource) => {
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
  }

  async function relations(rid, dir = 'both', limit = 30) {
    const direction = ['out', 'in', 'both'].includes(dir) ? dir : 'both'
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
  }

  return { baseUrl, getCard, searchCards, relations }
}
