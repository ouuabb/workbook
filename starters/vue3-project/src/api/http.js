/**
 * 本文件教什么：
 *   1. 用原生 fetch 发一次「可取消、可超时」的 HTTP 请求：AbortController + setTimeout。
 *   2. 调试台的 URL 组装规则：绝对地址直用、相对地址拼 baseUrl、`{{变量}}` 用环境变量替换。
 *   3. 网络失败不抛到页面：断网 / CORS / 超时都归一成 `{ ok:false, status:0, error }`。
 *   4. 统一产出 SendResult：状态码、耗时、字节数、响应头、响应文本。
 * API / 语法最小用法：
 *   ```js
 *   const controller = new AbortController()
 *   const timer = setTimeout(() => controller.abort(), 10000)
 *   const response = await fetch(url, { method, headers, body, signal: controller.signal })
 *   const text = await response.text()
 *   clearTimeout(timer)
 *   ```
 * 在数据流里起什么作用：
 *   发送链路的纯函数层（不碰 Vue、不碰 store）：
 *   `useRequestRunner` 把表单草稿 + 激活环境变量传进来 → 这里组装 URL/headers/body
 *   → 真正 fetch → 返回 SendResult → runner 负责写历史、发事件。
 *   把「拼 URL」和「发请求」都放在这里，视图层就只剩展示。
 * 常见错误：
 *   1. GET 请求带 body → fetch 直接抛 `Request with GET/HEAD method cannot have body`；
 *      本文件按 method 做了拦截。
 *   2. 只 abort 不清理定时器 → 请求很快返回后定时器还在，卸载后仍会触发一次 abort。
 *   3. 把 abort 当成网络错误 → 提示「网络错误」会误导用户；这里区分超时 / 手动取消。
 *   4. `response.json()` 直接调用 → 遇到非 JSON 响应（HTML 错误页）就抛异常；
 *      因此统一先 `text()`，是否美化交给展示层。
 *   5. 相对地址忘记拼 baseUrl → fetch 会打到当前页面域名（Vite 开发服务器）上，返回 index.html。
 * 相关文件：
 *   src/composables/useRequestRunner.js（调用方）、src/stores/environments.js（变量来源）、
 *   src/components/ResponsePanel.vue（展示 SendResult）、src/utils/format.js（格式化）。
 * 阅读顺序：
 *   data/seed.js → api/http.js → composables/useRequestRunner.js → stores/history.js。
 */
// ────────────────────────────────────────────────────────────
// HTTP 层设计说明
// 这一层只做「纯函数 + 一次 fetch」，不碰 UI、不碰 store
// ────────────────────────────────────────────────────────────
//
// 【一、分层】
// 1. prepareRequest 负责组装：URL、方法、请求头、请求体。
// 2. sendRequest 负责一次真实网络调用与结果归一化。
// 3. toCurl 负责把一次请求翻译成可复制的命令。
// 4. 三者都是纯函数，方便单独测试与复用。
//
// 【二、URL 组装】
// 1. 相对路径拼 baseUrl，绝对路径原样使用。
// 2. 查询参数按数组顺序拼接，空值跳过。
// 3. 变量替换发生在拼 URL 之前，{{baseUrl}} 之类先展开。
// 4. 为什么顺序重要？先替换再拼接，才能把变量拼进路径段。
//
// 【三、请求头】
// 1. 默认只加 Content-Type（有请求体时）。
// 2. 用户显式写的头优先级更高，不覆盖。
// 3. 为什么不默认加 Authorization？不同 API 鉴权方式不同。
//
// 【四、超时与取消】
// 1. AbortController 同时承担「超时」与「用户取消」。
// 2. 超时用 setTimeout + abort，成功后 clearTimeout。
// 3. 取消产生的错误与真正的网络错误分开标记。
// 4. 为什么不用 Promise.race？abort 能真正断开底层连接。
//
// 【五、结果归一化】
// 1. 无论成败都返回同一种形状，页面只判断 ok。
// 2. 非 2xx 也是「有响应」，body 照常解析。
// 3. 网络层错误把 error 字段填上文案，不抛出异常。
// 4. 为什么不让调用方 try/catch？页面不需要感知 fetch 的异常面。
//
// 【六、响应大小】
// 1. 用 Blob/文本长度估算字节数。
// 2. 大文件不在本项目处理，这里只做提示。
//
// 【七、常见错误】
// 1. 忘记在 finally 里 clearTimeout，请求爆炸后仍占定时器。
// 2. 把 abort 当成 error 报红字，用户以为自己操作错了。
// 3. 请求头里写死了 Content-Type，导致 form 类型发错。
// 4. baseUrl 末尾带斜杠又拼一个斜杠，出现 //。
//
// 【八、练习】
// 1. 增加「重试一次」选项。
// 2. 记录请求耗时并展示在历史里。
//
// ────────────────────────────────────────────────────────────


// 规格限定只允许这五种方法；下拉框与校验都从这里取，避免两处硬编码。
export const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE']

// 不允许携带请求体的方法（fetch 规范限制，带上会直接抛 TypeError）。
const BODYLESS_METHODS = new Set(['GET', 'HEAD'])

/**
 * 判断是否绝对地址。
 * 为什么不用 `new URL()` 判断：`{{BASE_URL}}/x` 这种未替换的模板字符串会让 URL 构造函数抛异常。
 * @param {string} url
 * @returns {boolean}
 */
export function isAbsoluteUrl(url) {
  return /^[a-z][a-z\d+\-.]*:\/\//i.test(String(url ?? '').trim())
}

/**
 * 把 `{{变量名}}` 替换成环境变量值。
 * 为什么查不到时保留原样：页面上一眼能看到 `{{MISSING}}`，比替换成空字符串更好排查。
 * 变量支持两种入参：`[{ key, value, enabled }]` 数组（环境 store 的形状）或普通对象。
 * @param {string} text 可能含模板变量的文本
 * @param {Array|Record<string, string>} variables 环境变量
 * @returns {string}
 */
export function interpolateVariables(text, variables = []) {
  const table = Array.isArray(variables)
    ? Object.fromEntries(
        variables
          .filter((row) => row && row.enabled !== false && row.key)
          .map((row) => [row.key, row.value ?? '']),
      )
    : { ...variables }

  return String(text ?? '').replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (raw, name) => {
    const value = table[name]
    // 空字符串也是合法值，所以只判断 undefined。
    return value === undefined ? raw : String(value)
  })
}

/**
 * 拼接 baseUrl 与相对路径。
 * 规则：base 去掉结尾斜杠，path 保证有前导斜杠；path 为空时直接返回 base。
 * @param {string} baseUrl
 * @param {string} path
 * @returns {string}
 */
export function joinUrl(baseUrl, path) {
  const base = String(baseUrl ?? '').replace(/\/+$/, '')
  const tail = String(path ?? '').trim()
  if (!base) return tail
  if (!tail) return base
  return tail.startsWith('/') ? `${base}${tail}` : `${base}/${tail}`
}

/**
 * 把启用的 query 行拼到 URL 后面。
 * 为什么用 URLSearchParams：它负责编码中文与空格，手拼字符串很容易漏 encodeURIComponent。
 * @param {string} url
 * @param {Array<{ key: string, value: string, enabled: boolean }>} params
 * @returns {string}
 */
export function applyQuery(url, params = []) {
  const search = new URLSearchParams()
  for (const row of params) {
    if (!row || row.enabled === false || !row.key) continue
    search.append(row.key, row.value ?? '')
  }
  const query = search.toString()
  if (!query) return url
  // URL 里可能已经有 `?`（例如用户直接写了查询串），决定用 & 还是 ? 连接。
  return `${url}${url.includes('?') ? '&' : '?'}${query}`
}

/**
 * 调试台的核心 URL 组装：变量替换 → 绝对地址判断 → 拼 baseUrl → 追加查询参数。
 * 这个函数是纯函数，方便在页面里做「发送前预览」。
 * @param {{ url?: string, baseUrl?: string, params?: Array, variables?: Array|Record<string, string> }} input
 * @returns {string}
 */
export function buildRequestUrl({ url = '', baseUrl = '', params = [], variables = [] } = {}) {
  const rawUrl = interpolateVariables(String(url).trim(), variables)
  const rawBase = interpolateVariables(String(baseUrl ?? '').trim(), variables)
  const absolute = isAbsoluteUrl(rawUrl) ? rawUrl : joinUrl(rawBase, rawUrl)
  return applyQuery(absolute, params)
}

/**
 * 请求体归一化。
 * 三个决策：
 *   1. GET/HEAD 一律不带 body（fetch 规范限制）。
 *   2. bodyType 为 none 时不带 body；text 与 json 都按用户输入的原文发送，
 *      因为「格式错误的 JSON 也允许发出去」恰恰是调试台要暴露的问题。
 *   3. 空字符串视作「没有 body」，避免 httpbin 把空串当成有内容的请求体。
 * @param {{ method?: string, body?: string, bodyType?: string }} input
 * @returns {string|undefined}
 */
export function normalizeBody({ method = 'GET', body = '', bodyType = 'none' } = {}) {
  if (BODYLESS_METHODS.has(String(method).toUpperCase())) return undefined
  if (bodyType === 'none') return undefined
  const text = String(body ?? '')
  return text.length ? text : undefined
}

/**
 * 把 KV 行转成 Headers 对象，并补一个合理的 Content-Type。
 * 为什么不覆盖用户手写的 Content-Type：调试台必须尊重用户显式设置的头。
 * @param {Array<{ key: string, value: string, enabled: boolean }>} rows
 * @param {string} bodyType
 * @returns {Headers}
 */
export function buildHeaders(rows = [], bodyType = 'none') {
  const headers = new Headers()
  for (const row of rows) {
    if (!row || row.enabled === false || !row.key) continue
    try {
      headers.set(row.key.trim(), row.value ?? '')
    } catch {
      // 非法头名（例如含中文）会让 Headers.set 抛异常，跳过而不是让整次发送失败。
    }
  }
  const hasContentType = [...headers.keys()].some((key) => key.toLowerCase() === 'content-type')
  if (!hasContentType && bodyType === 'json') {
    headers.set('Content-Type', 'application/json')
  }
  if (!hasContentType && bodyType === 'text') {
    headers.set('Content-Type', 'text/plain;charset=UTF-8')
  }
  return headers
}

/**
 * 把响应头转成本项目的 KV 形状，便于复用 KeyValueEditor 的展示样式。
 * 注意：跨域请求下浏览器只暴露 CORS-safelisted 头，这不是 bug。
 * @param {Headers} headers
 * @returns {Array<{ id: string, key: string, value: string, enabled: boolean }>}
 */
export function headersToKV(headers) {
  const rows = []
  if (!headers || typeof headers.forEach !== 'function') return rows
  let index = 0
  headers.forEach((value, key) => {
    index += 1
    // 响应头不参与发送，id 只需要在当前数组里唯一，因此不需要 uid 的随机性。
    rows.push({ id: `res_${index}`, key, value: String(value), enabled: true })
  })
  return rows
}

/**
 * 计算字符串的 UTF-8 字节数。
 * 为什么不复用 `text.length`：中文一个字在 UTF-8 里是 3 字节，长度会明显偏小。
 * @param {string} text
 * @returns {number}
 */
export function byteLength(text) {
  const value = String(text ?? '')
  if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(value).length
  // 极老环境兜底：按字符编码估算，仅供展示。
  return unescape(encodeURIComponent(value)).length
}

/**
 * 组装一次发送所需的全部输入，供 runner 与「URL 预览」共用。
 * 把预览与实际发送绑在同一个函数上，才能保证「看到的就是发出去的」。
 * @param {{ request?: object, baseUrl?: string, variables?: Array }} input
 * @returns {{ url: string, method: string, headers: Headers, body: string|undefined }}
 */
export function prepareRequest({ request = {}, baseUrl = '', variables = [] } = {}) {
  const method = String(request.method ?? 'GET').toUpperCase()
  const url = buildRequestUrl({
    url: request.url,
    baseUrl,
    params: request.params,
    variables,
  })
  return {
    url,
    method,
    headers: buildHeaders(request.headers, request.bodyType),
    body: normalizeBody({ method, body: request.body, bodyType: request.bodyType }),
  }
}

/**
 * 发送请求，永远返回 SendResult，不抛异常。
 * 关键顺序：先建 AbortController 与超时定时器，再 fetch，finally 里清理定时器。
 * @param {{
 *   method?: string, url: string, headers?: Array, body?: string, bodyType?: string,
 *   timeoutMs?: number, signal?: AbortSignal
 * }} input
 * @returns {Promise<{ ok: boolean, status: number, statusText: string, durationMs: number,
 *   size: number, headers: Array, body: string, error?: string }>}
 */
export async function sendRequest({
  method = 'GET',
  url,
  headers = [],
  body = '',
  bodyType = 'none',
  timeoutMs = 10000,
  signal,
} = {}) {
  const startedAt = performance.now()
  const controller = new AbortController()
  // 两个取消来源：用户点「取消」的外部 signal，以及超时定时器。任一触发都会 abort。
  let timedOut = false
  let timer = null

  const abortFromOutside = () => controller.abort()
  if (signal) {
    if (signal.aborted) controller.abort()
    else signal.addEventListener('abort', abortFromOutside, { once: true })
  }
  if (timeoutMs > 0) {
    timer = setTimeout(() => {
      timedOut = true
      controller.abort()
    }, timeoutMs)
  }

  try {
    const response = await fetch(url, {
      method: String(method).toUpperCase(),
      headers: buildHeaders(headers, bodyType),
      body: normalizeBody({ method, body, bodyType }),
      signal: controller.signal,
      // 调试台允许跨域读取响应；对方没给 CORS 头时浏览器会拒绝，走下面的 catch。
      mode: 'cors',
      credentials: 'omit',
      redirect: 'follow',
    })

    // 统一读 text：HTML / 纯文本错误页也能原样展示，是否美化由展示层决定。
    const text = await response.text()

    return {
      ok: response.ok,
      status: response.status,
      statusText: response.statusText,
      durationMs: Math.round(performance.now() - startedAt),
      size: byteLength(text),
      headers: headersToKV(response.headers),
      body: text,
    }
  } catch (error) {
    // 三类失败归一化：超时、主动取消、其他网络错误（断网 / CORS / DNS / 证书）。
    const aborted = error?.name === 'AbortError'
    let message
    if (timedOut) {
      message = `请求超时：超过 ${timeoutMs} ms 未返回，已在客户端中止`
    } else if (aborted) {
      message = '请求已取消'
    } else {
      message = `网络错误：${error?.message || error}（常见原因：断网、CORS 未放行、地址不可达）`
    }
    return {
      ok: false,
      status: 0,
      statusText: '',
      durationMs: Math.round(performance.now() - startedAt),
      size: 0,
      headers: [],
      body: '',
      error: message,
    }
  } finally {
    // 必须清理：否则成功返回后定时器仍可能在 timeoutMs 后触发一次无意义的 abort。
    if (timer) clearTimeout(timer)
    if (signal) signal.removeEventListener?.('abort', abortFromOutside)
  }
}

/**
 * 把一次发送的输入整理成可复制的 curl 命令（响应面板的「复制 curl」用）。
 * 只是文本拼装，不做 shell 转义之外的处理，方便用户贴到终端复现。
 * @param {{ method: string, url: string, headers: Array, body: string|undefined }} input
 * @returns {string}
 */
export function toCurl({ method = 'GET', url, headers = [], body } = {}) {
  const parts = [`curl -X ${String(method).toUpperCase()} '${url}'`]
  for (const row of headers) {
    if (!row || row.enabled === false || !row.key) continue
    parts.push(`  -H '${row.key}: ${String(row.value ?? '').replace(/'/g, "'\\''")}'`)
  }
  if (body) parts.push(`  --data-raw '${String(body).replace(/'/g, "'\\''")}'`)
  return parts.join(' \\\n')
}
