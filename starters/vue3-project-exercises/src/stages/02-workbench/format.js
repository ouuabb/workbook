/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：纯函数：uid、环境变量替换、query 拼接、headers 转换、JSON 格式化、时间/状态格式化。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 ref 与 reactive 对比](https://cordis.234.wiki/notes/db6a35d7-0c01-443e-ad68-97c82e3d2a40)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 watchEffect 是什么](https://cordis.234.wiki/notes/7ae8aace-3f74-4e00-a06b-932ad694204d)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 * - [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 * - [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)
 *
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
