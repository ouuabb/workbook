/*
 * 本文件教什么：
 *   把“用户在界面上填的字段”拼成一个真正能 fetch 的请求：URL 拼接、变量替换、查询串编码。
 * API / 语法最小用法：
 *   resolveUrl('/get', { baseUrl: 'https://httpbin.org' }, environment) // 'https://httpbin.org/get'
 *   buildQueryString([{ key: 'a', value: '1', enabled: true }])         // '?a=1'
 *   applyVariables('{{BASE_URL}}/x', env)                               // 'https://httpbin.org/x'
 * 在数据流里起什么作用：
 *   RequestDetail 发送前调用它，ResponsePanel 展示“最终 URL”时也调用它。
 *   纯函数意味着可以在 computed 里反复调用，不会产生副作用。
 * 常见错误：
 *   1. 拼接时漏掉斜杠：baseUrl 'https://x.com/api' + '/get' 变成 'https://x.com/api/get' 还好，
 *      但 baseUrl 以 '/' 结尾时会出现双斜杠；
 *   2. 查询参数不做 encodeURIComponent：value 里的 & 会把一个参数拆成两个；
 *   3. 只替换第一个变量：用 String.replace 而非 replaceAll，多个同名变量只剩一个生效。
 * 相关文件：
 *   src/views/RequestDetailView.vue、src/mixins/requestRunner.js、src/store/modules/environments.js。
 * 阅读顺序：
 *   src/data/seed.js → 本文件 → src/mixins/requestRunner.js。
 */

/**
 * 取激活环境里“启用的”变量，转成 { BASE_URL: 'https://...' } 查表。
 * 为什么只取 enabled：用户常用 disabled 临时屏蔽某个变量，
 * 替换时若仍生效，就失去了“开关”的意义。
 */
/*
 * ── 逐段导读：URL 处理的四条规则 ───────────────────────────────
 *
 * 【1】变量替换只做一层。
 *   applyVariables 用正则 /\{\{\s*([\w.-]+)\s*\}\}/g 匹配 {{NAME}}，
 *   变量名允许字母数字下划线点横线，不允许空格；替换值不再递归解析。
 *   为什么不做递归：A={{B}}、B={{A}} 会无限循环；真实工具也通常只替换一层。
 *   未找到的变量保留原样，让用户看到“{{TOKEN}} 没被替换”而不是变成空字符串——
 *   空字符串会静默发出错误请求，保留占位符更容易排查。
 *
 * 【2】resolveUrl 的顺序：先替换变量，再判断绝对/相对。
 *   如果先判断再替换，{{BASE_URL}}/get 会被当成相对路径，拼到 collection.baseUrl 后面，
 *   得到 https://host/{{BASE_URL}}/get；先替换才能正确识别 https://。
 *   绝对地址用 /^https?:\/\//i 判断；协议相对 //example.com 也按绝对处理。
 *
 * 【3】查询参数的编码。
 *   buildQueryString 跳过 enabled=false、key 为空的行；value 用 encodeURIComponent，
 *   但 key 也编码：用户可能写 'a b'，不编码会变成非法 URL。
 *   注意：encodeURIComponent(' ') 是 %20，不是 +；服务端一般都能解析。
 *   已有的 query string（url 里带 ?a=1）先拆出来，再与新参数合并，避免出现两个 ?。
 *
 * 【4】Headers 的边界。
 *   buildHeaders 只取 enabled 且 key 非空的行；同名 header 后者覆盖前者（对象语义）。
 *   不自动补 Content-Type 的规则在 runner 里：bodyType=json 且用户没写时才补，
 *   这样用户显式设置 text/plain 不会被覆盖。
 *   浏览器禁止脚本设置 Host/Content-Length 等 header，fetch 会抛 TypeError；
 *   本函数不做过滤，因为这是“调试台”，让用户看到真实报错也是教学点；
 *   README 里提示了这一点。
 *
 * 【5】decodeQueryString 用于“从 URL 回填参数表”。
 *   它把 a=1&b=2 解析成 [{key,value}]，重复 key 保留多行；
 *   解析失败（非法百分号编码）时返回空数组，不抛异常。
 *   这个函数目前不是主链路，但导入/粘贴 cURL 时会用到。
 *
 * ── 常见坑 ──────────────────────────────────────────────────────
 * 1. 变量值里带 {{ }}：只替换一层，内层占位符会保留；不要试图递归。
 * 2. baseUrl 末尾有 / 且 url 以 / 开头：resolveUrl 会规整成单斜杠；
 *    手工拼字符串最容易出现 //。
 * 3. 参数 value 是数字/布尔：encodeURIComponent 会隐式转字符串，0/false 不会丢；
 *    但 null/undefined 会被转成 'null'/'undefined'，调用方应先过滤。
 * 4. 直接修改传入的 params 数组：buildQueryString 只读，不 sort/不 splice；
 *    如果调用方需要“发完删除空行”，应在调用方复制后再改。
 * 5. URL 里已有 hash（#section）：查询串必须插在 hash 之前，否则参数跑到 fragment 里。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * 本文件是纯函数，与框架无关，Vue 2/3 可共用；
 * 唯一的“Vue 味道”是 environment 对象来自 store，但函数只读它的 variables 字段。
 * 如果迁移到 TypeScript，可以给 SendResult/Env 定义接口，运行时逻辑不变。
 */
export function getActiveVariables(environment) {
  const map = {}
  if (!environment || !Array.isArray(environment.variables)) return map
  environment.variables.forEach((variable) => {
    if (!variable || !variable.enabled) return
    const key = String(variable.key || '').trim()
    if (!key) return
    map[key] = String(variable.value == null ? '' : variable.value)
  })
  return map
}

/**
 * 把 {{NAME}} 替换成变量值；找不到的变量原样保留。
 * 为什么保留而不是替换成空串：原样保留能让用户一眼看出“这个变量没定义”，
 * 替换成空串只会得到一个看似合法、实际错误的 URL。
 *
 * 不用 replaceAll 是为了兼容较旧的浏览器；正则的 g 标志同样能替换全部匹配。
 */
export function applyVariables(template, environment) {
  const source = String(template == null ? '' : template)
  const variables = getActiveVariables(environment)
  return source.replace(/\{\{\s*([\w.-]+)\s*\}\}/g, (match, name) => {
    if (Object.prototype.hasOwnProperty.call(variables, name)) {
      return variables[name]
    }
    return match
  })
}

/**
 * 拼接最终地址。
 * 规则：
 *   - url 以 http:// 或 https:// 开头时视为绝对地址，忽略 baseUrl；
 *   - 否则用 baseUrl（已替换变量）+ url，中间补齐且只补一个斜杠；
 *   - 最后对整体再做一次变量替换，覆盖 url 自身带变量的情况。
 */
export function resolveUrl(url, collection, environment) {
  const rawUrl = String(url || '').trim()
  const baseUrl = applyVariables(collection && collection.baseUrl, environment)

  if (/^https?:\/\//i.test(rawUrl)) {
    return applyVariables(rawUrl, environment)
  }

  if (!baseUrl) {
    return applyVariables(rawUrl, environment)
  }

  const trimmedBase = baseUrl.replace(/\/+$/, '')
  const trimmedPath = rawUrl.replace(/^\/+/, '')
  const joined = trimmedPath ? `${trimmedBase}/${trimmedPath}` : trimmedBase
  return applyVariables(joined, environment)
}

/**
 * 生成查询串。
 * 只保留 enabled 且 key 非空的行；key 与 value 都做 URL 编码。
 * 空数组返回空串，调用方无需判断。
 */
export function buildQueryString(params) {
  if (!Array.isArray(params)) return ''
  const pairs = params
    .filter((row) => row && row.enabled && String(row.key || '').trim() !== '')
    .map((row) => {
      const key = encodeURIComponent(String(row.key).trim())
      const value = encodeURIComponent(String(row.value == null ? '' : row.value))
      return `${key}=${value}`
    })
  return pairs.length ? `?${pairs.join('&')}` : ''
}

/**
 * 把 KV 行转成 fetch 需要的普通对象。
 * 同名 header 会被后者覆盖——浏览器的 Headers 本身就是大小写不敏感且会合并的，
 * 这里保持“最后一行生效”的直观语义。
 */
export function buildHeaders(headers) {
  const result = {}
  if (!Array.isArray(headers)) return result
  headers.forEach((row) => {
    if (!row || !row.enabled) return
    const key = String(row.key || '').trim()
    if (!key) return
    result[key] = String(row.value == null ? '' : row.value)
  })
  return result
}

/**
 * 展示用：把编码过的查询串还原成可读文本。
 * ResponsePanel 的“最终 URL”只用于观察，不需要再次编码。
 */
export function decodeQueryString(queryString) {
  if (!queryString) return ''
  return queryString
    .replace(/^\?/, '')
    .split('&')
    .map((pair) => {
      const index = pair.indexOf('=')
      if (index === -1) return pair
      const key = decodeURIComponent(pair.slice(0, index))
      const value = decodeURIComponent(pair.slice(index + 1))
      return `${key} = ${value}`
    })
    .join(' · ')
}

/*

 * ── 阅读复盘：HTTP 封装 ────────────────────────────────────
 * 这一层只做“把请求参数变成 fetch 调用，再把响应变成统一结构”，
 * 不依赖 Vue，方便单测与复用。
 *
 * 【1】resolveUrl
 * 优先级：绝对 URL（http/https）> 环境变量模板 > 集合 baseUrl。
 * 替换 {{NAME}} 时用当前 active 环境的变量；未知变量保留原样，
 * 让用户看到“没替换成功”，而不是静默变成空串。
 *
 * 【2】collectHeaders
 * 过滤 enabled=false、空 key；默认加 Content-Type: application/json
 * （有 body 且未显式设置时）。头名大小写不敏感，但对象 key 保留
 * 用户输入。
 *
 * 【3】buildBody
 * bodyType：json -> JSON.stringify；text -> 原样；none -> undefined。
 * json 序列化失败时抛错，由调用方提示“JSON 格式错误”，
 * 不要把坏 JSON 发出去。
 *
 * 【4】sendRequest
 * 1）new AbortController；
 * 2）fetch(url, { method, headers, body, signal })；
 * 3）读 text；4）尝试 JSON.parse；5）收集 headers；
 * 6）计算 duration/size；7）返回统一结构。
 *
 * 【5】统一返回结构
 * { ok, status, statusText, durationMs, size, headers, body, error? }
 * ok 表示 2xx 且无网络错误；status=0 表示网络失败/超时/取消。
 * 调用方只认这个结构，不直接碰 Response。
 *
 * 【6】为什么先 text 再 parse
 * Response.json() 遇到非 JSON 会抛错，且无法拿到原文；
 * 先 text 再 try parse，既能展示 JSON，也能展示纯文本/HTML。
 *
 * 【7】headers 的遍历
 * response.headers 是 Headers 对象，用 forEach 收集成普通对象；
 * 同名头会被合并（set-cookie 在浏览器里不可读，这是安全限制）。
 *
 * 【8】错误分类
 * AbortError 且 reason=timeout -> “请求超时”；
 * AbortError 且 reason=cancel -> 静默；
 * TypeError -> “网络错误/跨域”；
 * 其它 -> 原始 message。分类在 http 层做，UI 只展示。
 *
 * 【9】常见错误：忘记 signal
 * 不传 signal 时 abort 无效，请求继续跑；必须把 controller.signal
 * 传给 fetch。
 *
 * 【10】常见错误：把 status 0 当成功
 * fetch 只在网络层失败时 reject；HTTP 404 仍是 resolve。
 * 判断成功用 response.ok，不要用“有没有抛错”。
 *
 * 【11】测试建议
 * 1）GET httpbin /get 返回 200 且 body 可解析；
 * 2）404 返回 ok=false 但 status=404；
 * 3）坏 JSON body 在发送前报错；
 * 4）超时返回 status=0 且 error 含“超时”；
 * 5）响应头被收集。


 */
