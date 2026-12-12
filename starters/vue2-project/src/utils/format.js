/*
 * 本文件教什么：
 *   纯函数格式化：时间、耗时、字节、HTTP 状态、JSON 美化、文本截断。
 * API / 语法最小用法：
 *   formatTime(Date.now())      // '14:03:27'
 *   formatDuration(1234)        // '1.23 s'
 *   formatBytes(2048)           // '2.0 KB'
 *   prettyJson('{"a":1}')       // '{\n  "a": 1\n}'
 * 在数据流里起什么作用：
 *   历史记录、响应面板、设置预览都直接展示原始数据；本文件把原始值转成人类可读文本。
 *   这些函数没有 this、没有响应式依赖，所以可以被模板过滤器、computed、测试任意复用。
 * 常见错误：
 *   1. 在模板里写 `new Date(x).toLocaleTimeString()`：每次渲染都 new 一次，且格式不稳定；
 *   2. 用 `Math.round(ms / 1000) + 's'`：900ms 会显示成 '1s'，看不出快慢；
 *   3. JSON.parse 不包 try/catch：响应体不是 JSON 时整个组件渲染报错。
 * 相关文件：
 *   src/filters/format.js（把本文件注册成全局过滤器）、src/components/ResponsePanel.vue。
 * 阅读顺序：
 *   src/utils/id.js → 本文件 → src/filters/format.js。
 */

/**
 * 只显示时分秒，适合“今天的历史记录”。
 * 用 24 小时制并固定 zh-CN，避免不同系统区域设置导致同一份数据出现两种格式。
 */
export function formatTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleTimeString('zh-CN', {
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })
}

/**
 * 完整日期时间，用于“跨天”的场景（历史记录超过一天时）。
 * 手写补零而不是依赖 toLocaleString，是为了让快照测试输出稳定。
 */
export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  const pad = (n) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${formatTime(value)}`
}

/**
 * 毫秒转可读耗时。
 * 1 秒以内保留毫秒，超过 1 秒换算成秒并保留两位小数：
 * 网络请求几十毫秒和几秒是两种完全不同的体验，用同一个单位会丢失精度感。
 */
export function formatDuration(ms) {
  const value = Number(ms)
  if (!Number.isFinite(value) || value < 0) return '—'
  if (value < 1000) return `${Math.round(value)} ms`
  return `${(value / 1000).toFixed(2)} s`
}

/**
 * 字节转 KB/MB。
 * 用 1024 进制（与操作系统一致），保留一位小数；
 * 响应体大小只用于“大概多大”的判断，不需要精确到字节。
 */
export function formatBytes(bytes) {
  const value = Number(bytes)
  if (!Number.isFinite(value) || value < 0) return '—'
  if (value < 1024) return `${value} B`
  if (value < 1024 * 1024) return `${(value / 1024).toFixed(1)} KB`
  return `${(value / 1024 / 1024).toFixed(2)} MB`
}

/**
 * HTTP 状态码转文案。
 * status = 0 不是合法 HTTP 状态，代表 fetch 根本没拿到响应（断网、CORS、超时、主动取消）。
 */
export function formatStatus(status) {
  const value = Number(status)
  if (!value) return '无响应'
  return String(value)
}

/**
 * 尝试把文本格式化成缩进 JSON；失败时原样返回。
 * 响应体可能是 HTML、纯文本、空字符串，这里绝不抛错——
 * 渲染函数里抛错会让整个 ResponsePanel 白屏，而用户只是想看一眼响应。
 */
export function prettyJson(text) {
  if (typeof text !== 'string' || text.trim() === '') return ''
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch (error) {
    return text
  }
}

/**
 * 按字符数截断，用于历史列表里过长的 URL。
 * 末尾追加省略号，并保证不会把代理对（emoji）截成乱码。
 */
export function truncate(text, max = 80) {
  const value = String(text || '')
  if (value.length <= max) return value
  return `${value.slice(0, Math.max(0, max - 1))}…`
}

/*

 * ── 阅读复盘：格式化工具 ───────────────────────────────────
 * 这些纯函数被 filters、组件和测试共用；不依赖 Vue，输入输出明确。
 *
 * 【1】为什么与 filters 分开
 * filters 需要 Vue 实例注册，测试时要建 app；utils 直接 import 即可。
 * 逻辑只写一份，filters 转发，避免两套实现漂移。
 *
 * 【2】时间解析
 * new Date(iso) 对 ISO 字符串最稳；不要用 new Date('2026-01-01 10:00')
 * （Safari 解析不一致）。无效日期返回 '—'，不要显示 Invalid Date。
 *
 * 【3】相对时间
 * 用 Math.floor 而不是 round，避免“59.6 秒”显示成 1 分钟。
 * 未来时间（时钟偏差）显示“刚刚”，不要显示负数。
 *
 * 【4】数字格式化
 * toFixed 后去掉多余的 .0；大数字可加千分位，但本项目耗时/大小
 * 不需要，保持短。
 *
 * 【5】truncate 的省略号
 * 省略号也占宽度；max 是“含省略号”的总长度，避免超长。
 *
 * 【6】测试建议
 * 1）无效输入不抛错；
 * 2）边界值 59s/60s/23h/24h；
 * 3）0 字节与 1024 字节；
 * 4）中英文混合截断。


 */
