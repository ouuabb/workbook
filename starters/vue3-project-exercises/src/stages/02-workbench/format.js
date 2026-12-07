/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：纯函数：uid、环境变量替换、query 拼接、headers 转换、JSON 格式化、时间/状态格式化。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

/**
 * 小工具集中放在这里，页面和 store 共用。
 * 这些函数都是纯函数，不依赖 Vue，方便单独理解。
 */

// 给集合、请求、历史生成稳定且足够短的 id。
export function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

// 把 {{baseUrl}} 这类占位符替换成环境变量。
// 只做一次替换；缺失的变量保留原样，避免静默拼出一个错误地址。
export function interpolate(text, variables = {}) {
  return String(text || '').replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(variables, key) ? variables[key] : match
  })
}

// 把 KeyValueEditor 里的 params 数组拼到 URL 上。
// 空 key 跳过；已编码的值不再重复编码。
export function appendQuery(url, params = []) {
  const pairs = params
    .filter((row) => row && row.key.trim())
    .map((row) => `${encodeURIComponent(row.key.trim())}=${encodeURIComponent(row.value ?? '')}`)
  if (!pairs.length) return url
  return `${url}${url.includes('?') ? '&' : '?'}${pairs.join('&')}`
}

// 请求头数组转成 fetch 需要的普通对象，并过滤空行。
export function toHeaderObject(rows = []) {
  return Object.fromEntries(
    rows
      .filter((row) => row && row.key.trim())
      .map((row) => [row.key.trim(), row.value ?? '']),
  )
}

// 把响应体转成适合放进 <pre> 的文本。
export function prettyBody(body) {
  if (body === null || body === undefined) return ''
  if (typeof body === 'string') return body
  try {
    return JSON.stringify(body, null, 2)
  } catch {
    return String(body)
  }
}

export function formatTime(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

export function statusClass(status) {
  if (!status) return ''
  return status >= 200 && status < 400 ? 'status-ok' : 'status-bad'
}
