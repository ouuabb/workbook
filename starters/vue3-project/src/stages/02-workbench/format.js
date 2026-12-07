/**
 * 阶段 02-workbench · 请求工作台
 *
 * 【本文件在教什么】
 * 本文件不直接调 Vue API，它示范一件容易被忽略的事：把“纯计算规则”从组件里抽出来。
 * 六个函数都是纯函数——同样的输入永远得到同样的输出、不改外部状态、不依赖 this 和组件实例。
 * 抽出来的好处很具体：`interpolate` / `appendQuery` 能被 HomeView 和 RequestDetailView 同时复用，
 * 出问题时可以脱离页面单独推演，测试时也不需要挂载组件（本参考版没写测试，但结构上允许）。
 *
 * 【API 最小用法】
 *   - 普通函数 + 默认参数：`appendQuery(url, params = [])`，调用方漏传就得到空数组，不会报错。
 *   - Object.fromEntries：把 `[[key, value], ...]` 变成 `{ key: value }`，正好是 fetch 的 headers 想要的结构。
 *   - JSON.stringify(value, null, 2)：第三个参数 2 表示缩进两格，用来“美化”响应体。
 *   - encodeURIComponent：拼 query 前必须编码，否则空格、中文、`&` 会破坏 URL 结构。
 *   - toLocaleString('zh-CN', {...})：按中文习惯格式化时间，比手写 padStart 更省事。
 *
 * 【在本项目的数据流】
 *   环境变量（environments store 的 variables）
 *     → interpolate(url, variables)：把 {{baseUrl}} 换成 https://jsonplaceholder.typicode.com
 *     → appendQuery(已替换的 url, draft.params)：把 KeyValueEditor 的行拼成 ?a=1&b=2
 *     → 得到 HomeView 展示的“实际请求地址”，交给 useRequestRunner.send()
 *   toHeaderObject(rows)：KeyValueEditor 的行 → 普通对象 → 直接作为 fetch 的 headers
 *   prettyBody / statusClass / formatTime：只负责“显示层格式化”，被 ResponsePanel、HistoryView、RequestDetailView 调用
 *   uid：给新集合 / 新请求 / 新历史生成前缀 id，保证 localStorage 里不冲突
 *
 * 【常见错误】
 *   1. interpolate 用 `variables[key]` 前不判存在：变量没配时会得到 undefined，URL 变成 ".../undefined/posts"，
 *      这种错误请求能发出去、返回 404，排查半天。所以这里用 hasOwnProperty 判断，缺失就保留 {{xxx}} 原样。
 *   2. appendQuery 忘记 encodeURIComponent：`q=hello world` 会变成非法 URL；值里有 `&` 还会被当成新参数。
 *   3. 不看 `url.includes('?')` 就直接拼 `?`：原地址已带查询串时会得到 `?a=1?b=2`。
 *   4. 以为 interpolate 会递归替换：它只 replace 一遍；变量值里再含占位符不会被二次替换。
 *   5. 把 prettyBody 的返回当对象用：它返回的是字符串（给 <pre> 用的），不是解析后的 JSON。
 *   6. statusClass 里 `!status` 把 0 当成“没有状态”（如请求还没返回），所以 0 返回空字符串，不显示红/绿。
 *
 * 【阅读顺序】
 *   先读本文件（都是小函数，没有框架）→ 02-workbench/HomeView.vue 的 resolvedUrl 计算属性
 *   → 02-workbench/useRequestRunner.js（这些值怎么被发出去）→ 02-workbench/ResponsePanel.vue（怎么显示）
 *   想单独验证某个函数：在浏览器控制台 import 不方便，可以直接在 HomeView 里打断点看入参。
 *
 * 【相关笔记】
 *   本文件本身没有 Vue API；调用它的 computed / watch 见：
 *   - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 *   - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 */

/**
 * 小工具集中放在这里，页面和 store 共用。
 * 这些函数都是纯函数，不依赖 Vue，方便单独理解。
 */

// 给集合、请求、历史生成稳定且足够短的 id。
// 优先级：浏览器有 crypto.randomUUID 就用它（8 位足够在本地不重复），否则退回“时间戳 + 随机数”。
// 为什么不用自增数字：localStorage 里可能同时存在旧数据，自增会撞 id；前缀（col/req/run）方便肉眼看数据。
export function uid(prefix = 'id') {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
}

// 把 {{baseUrl}} 这类占位符替换成环境变量。
// 只做一次替换；缺失的变量保留原样，避免静默拼出一个错误地址。
// 正则含义：\{\{ 两个左花括号 → \s* 可有可无空格 → ([\w.-]+) 变量名（字母数字、下划线、点、横线）
// → \s* → \}\} 两个右花括号。/g 表示全局替换，一个 URL 里有多个占位符都会换。
export function interpolate(text, variables = {}) {
  return String(text || '').replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (match, key) => {
    return Object.prototype.hasOwnProperty.call(variables, key) ? variables[key] : match
  })
}

// 把 KeyValueEditor 里的 params 数组拼到 URL 上。
// 空 key 跳过；已编码的值不再重复编码。
// 注意“已编码的值不再重复编码”这句只对值本身的语义成立：这里仍然统一 encodeURIComponent，
// 所以如果你在值里手写了 %20，会被编码成 %2520——正确做法是直接写空格，交给这里编码。
export function appendQuery(url, params = []) {
  const pairs = params
    .filter((row) => row && row.key.trim())
    .map((row) => `${encodeURIComponent(row.key.trim())}=${encodeURIComponent(row.value ?? '')}`)
  if (!pairs.length) return url
  return `${url}${url.includes('?') ? '&' : '?'}${pairs.join('&')}`
}

// 请求头数组转成 fetch 需要的普通对象，并过滤空行。
// 同样的“数组 → 对象”规则在 toHeaderObject 和 prettyBody 之外没有复用点，所以各写各的更好读。
export function toHeaderObject(rows = []) {
  return Object.fromEntries(
    rows
      .filter((row) => row && row.key.trim())
      .map((row) => [row.key.trim(), row.value ?? '']),
  )
}

// 把响应体转成适合放进 <pre> 的文本。
// 三种情况：空 → 空字符串；字符串（如 HTML / 纯文本）原样返回；对象 → 缩进两格的 JSON。
// try/catch 是为了极端情况（循环引用、BigInt）：stringify 会抛错，兜底用 String(body) 至少不白屏。
export function prettyBody(body) {
  if (body === null || body === undefined) return ''
  if (typeof body === 'string') return body
  try {
    return JSON.stringify(body, null, 2)
  } catch {
    return String(body)
  }
}

// 历史列表里显示“什么时候发的请求”。
// 入参是 ISO 字符串（history.record 里 new Date().toISOString()），非法日期返回占位符 ‘—’，
// 避免页面出现 Invalid Date。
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

// 根据 HTTP 状态码返回 CSS 类名，模板里写成 :class="statusClass(status)"。
// 2xx/3xx 算“成功”用绿色，其余（含 4xx/5xx）用红色；
// 还没拿到响应时 status 是 0，返回空字符串表示“不上色”，这就是上面 `if (!status)` 的用意。
export function statusClass(status) {
  if (!status) return ''
  return status >= 200 && status < 400 ? 'status-ok' : 'status-bad'
}
