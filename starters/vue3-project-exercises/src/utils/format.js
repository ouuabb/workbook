/**
 * 本文件教什么：
 *   1. 展示层格式化应该写成纯函数：同一份数据在列表、详情、响应面板里用同一套规则。
 *   2. 时长、字节数、时间戳、JSON 美化这四类「调试台必备」的格式化怎么写。
 *   3. 为什么格式化函数不放进组件：组件里重复写 `toFixed` 会慢慢长出三四套不一致的写法。
 * API / 语法最小用法：
 *   ```js
 *   import { formatDuration, formatBytes, formatTime, prettyJson } from '@/utils/format'
 *   formatDuration(1234)   // '1.23 s'
 *   formatBytes(2048)      // '2.0 KB'
 *   ```
 * 在数据流里起什么作用：
 *   只读的最后一公里。store / api 层保留原始数字（毫秒、字节、ISO 字符串），
 *   到模板渲染前才调用这里转成人类可读文本；不做任何状态修改。
 * 常见错误：
 *   1. 在格式化函数里读响应式或改状态 → 变成副作用，computed 缓存会失效。
 *   2. 用 `new Date(iso)` 后又用 `toLocaleString` 不传 locale → 不同机器输出不同格式，
 *      截图与文档对不上；这里固定 `zh-CN` 与 24 小时制。
 *   3. `JSON.stringify(obj, null, 2)` 直接作用在非 JSON 文本上 → 抛异常；
 *      所以 `prettyJson` 先 try/catch，失败就原样返回。
 *   4. 把字节数和毫秒数混用同一个函数 → 单位错乱，页面上会出现 `0.5 ms` 的响应大小。
 * 相关文件：
 *   src/api/http.js（产出 durationMs / size）、src/components/ResponsePanel.vue（消费）、
 *   src/views/HistoryView.vue（历史列表展示）。
 * 阅读顺序：
 *   utils/id.js → utils/format.js → utils/storage.js → data/seed.js → api/http.js。
 */

/**
 * 毫秒转可读时长：小于 1 秒显示毫秒，否则显示秒并保留两位。
 * 为什么不用固定小数位：`87 ms` 比 `87.00 ms` 更好读，也避免误导精度。
 * @param {number} ms
 * @returns {string}
 */
export function formatDuration(ms) {
  const value = Number(ms)
  // 非数字与负数都当成 0，避免模板里出现 'NaN ms'。
  if (!Number.isFinite(value) || value < 0) return '—'
  if (value < 1000) return `${Math.round(value)} ms`
  return `${(value / 1000).toFixed(2)} s`
}

/**
 * 字节数转 KB / MB。以 1024 为进制，和浏览器 DevTools 的显示习惯一致。
 * @param {number} bytes
 * @returns {string}
 */
export function formatBytes(bytes) {
  const value = Number(bytes)
  if (!Number.isFinite(value) || value <= 0) return '0 B'
  if (value < 1024) return `${value} B`
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`
  return `${(value / (1024 * 1024)).toFixed(2)} MB`
}

/**
 * ISO 时间字符串转 `MM-DD HH:mm:ss`。
 * 为什么不用 `toLocaleString()`：它包含年份与中文「上午/下午」，列表里太长。
 * 为什么固定 zh-CN + hour12:false：保证不同系统语言下输出一致。
 * @param {string} iso 例如 2025-01-02T03:04:05.000Z
 * @returns {string}
 */
export function formatTime(iso) {
  const date = new Date(iso)
  // 时间非法时返回原值，方便定位是哪条数据坏了。
  if (Number.isNaN(date.getTime())) return String(iso ?? '—')
  return new Intl.DateTimeFormat('zh-CN', {
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  })
    .format(date)
    .replace(/\//g, '-')
}

/**
 * 尝试把响应文本美化成 2 空格缩进的 JSON。
 * 为什么先判断首字符：大响应体能省掉一次 JSON.parse。
 * 为什么 catch 里返回原文：响应可能是 HTML 或纯文本，不能因为不是 JSON 就丢内容。
 * @param {string} text
 * @returns {string}
 */
export function prettyJson(text) {
  const raw = String(text ?? '')
  const trimmed = raw.trim()
  if (!trimmed || !['{', '['].includes(trimmed[0])) return raw
  try {
    return JSON.stringify(JSON.parse(trimmed), null, 2)
  } catch {
    return raw
  }
}

/**
 * 把 HTTP 状态码归类成 ui 用的语气：ok / warn / error / idle。
 * 为什么状态为 0 单独处理：那是「请求没发出去」，不是服务端 5xx。
 * @param {number} status
 * @returns {'ok'|'warn'|'error'|'idle'}
 */
export function statusTone(status) {
  const code = Number(status)
  if (!code) return 'idle'
  if (code >= 200 && code < 300) return 'ok'
  if (code >= 300 && code < 400) return 'warn'
  return 'error'
}

/**
 * 按字符数截断长文本，用于列表预览。
 * 为什么不用 CSS `text-overflow`：导出、复制、title 属性都需要真实短文本。
 * @param {string} text
 * @param {number} max
 * @returns {string}
 */
export function truncate(text, max = 80) {
  const value = String(text ?? '').replace(/\s+/g, ' ').trim()
  return value.length <= max ? value : `${value.slice(0, max)}…`
}

/**
 * 把 KV 数组转成普通对象，便于日志打印与断言。
 * 只取 enabled 不为 false 且 key 非空的行，与发送逻辑保持同一套过滤规则。
 * @param {Array<{ key: string, value: string, enabled?: boolean }>} rows
 * @returns {Record<string, string>}
 */
export function kvToObject(rows) {
  const result = {}
  for (const row of Array.isArray(rows) ? rows : []) {
    if (!row || row.enabled === false || !row.key) continue
    result[row.key] = row.value ?? ''
  }
  return result
}
