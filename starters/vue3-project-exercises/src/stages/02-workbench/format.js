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

/*
 * 练习指导 · 阶段 02（本文件已完成，是纯函数层）
 *
 * 本文件练什么：把“不依赖 Vue 的数据处理”单独放一层，页面、store 都能复用。
 *
 * 函数契约（输入 → 输出）：
 *   uid(prefix = 'id') → string
 *     生成 `prefix-xxxx` 的短 id；集合/请求/历史都用它。
 *   interpolate(text, variables = {}) → string
 *     只替换 {{name}} 形式的占位符；变量缺失时保留原样（不静默变成 undefined）。
 *   appendQuery(url, params = []) → string
 *     过滤空 key，编码 key/value，按 url 里有没有 ? 选 & 或 ?。
 *   toHeaderObject(rows = []) → object
 *     请求头数组转 fetch 需要的普通对象，过滤空行。
 *   prettyBody(body) → string
 *     字符串原样返回；对象 JSON.stringify(_, null, 2)；null/undefined 返回 ''。
 *   formatTime(value) → string
 *     无效日期返回 '—'，否则 zh-CN 的“月日 时分秒”。
 *   statusClass(status) → '' | 'status-ok' | 'status-bad'
 *     ResponsePanel 和 HistoryView 用它给状态码上色。
 *
 * 验收（在 HomeView / HistoryView 里观察）：
 *   - 参数填 key=a value=1 → 实际请求出现 ?key=a；key 为空的行不出现；
 *   - URL 写 {{baseUrl}} 且环境变量存在 → “实际请求”里被替换；
 *   - 响应是 JSON 时右侧格式化缩进；纯文本时原样显示；
 *   - 历史里的时间可读，200 显示绿色、500 显示红色。
 *
 * 常见错误：
 *   - 在组件里重复写一遍格式化逻辑，导致两处行为不一致；
 *   - 把 variables 传成 ref（这里要普通对象，传 variables.value）；
 *   - 以为 interpolate 会处理缺失变量：它故意保留 {{x}}，让你发现配置问题。
 *
 * 参考版：starters/vue3-project/src/stages/02-workbench/format.js
 * 这是唯一允许直接阅读完整实现的工具文件：它没有 Vue 状态，抄思路不算抄答案。
 */
