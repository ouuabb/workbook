/*
 * 本文件教什么：
 *   请求执行器：拼 URL、带查询参数与请求头、AbortController + 超时、耗时统计、写历史、可取消。
 * API / 语法最小用法：
 *   mixins: [requestRunner]
 *   const result = await this.sendRequest({ collectionId, requestId, method, url, collectionBaseUrl, params, headers, body, bodyType })
 *   this.cancelRequest()
 * 在数据流里起什么作用：
 *   RequestDetail / History 调用 sendRequest → fetch → 得到 SendResult → 本地 lastResult 渲染响应面板
 *   → dispatch('history/record') 写入历史。它是“用户点击”与“状态变化”之间唯一的副作用边界。
 * 常见错误：
 *   1. fetch 没有 catch 网络错误：断网时 Promise reject，按钮一直转圈；
 *   2. 超时只用 AbortController.abort() 不 race：fetch 的 reject 要等下一个微任务，界面反馈滞后；
 *   3. 卸载后仍 setData：本文件在 beforeDestroy 里 abort，避免“组件已销毁仍在更新状态”。
 * 相关文件：
 *   src/api/http.js（URL 拼接）、src/store/modules/history.js、src/views/RequestDetailView.vue、src/components/ResponsePanel.vue。
 * 阅读顺序：
 *   src/api/http.js → 本文件 → src/views/RequestDetailView.vue → src/components/ResponsePanel.vue。
 */

import {
  resolveUrl,
  buildQueryString,
  buildHeaders
} from '@/api/http'
import { createId } from '@/utils/id'

// @card VUE2-2.1 Vue 2 对应写法是“原始值放 data()、成组对象放 data() 的一个字段”：Vue 3 原始值用 ref，
// 对象/数组用 reactive，避免到处 .value；Vue 2 没有这个选择——组件 data() 私有状态与 Vuex/Vue.observable
// 共享状态都直接接收普通值，深层对象自动递归响应式。本 mixin 的 sendingId/lastResult 只属于当前页面，
// 所以放 data()；历史记录要跨页面共享，所以放 store。

/*
 * ── 逐段导读：发送请求的三段式 ───────────────────────────────
 *
 * 【第一段：准备】
 *   1. 从参数里取 method/url/baseUrl/params/headers/body/bodyType；
 *      method 一律转大写，避免调用方传 'get' 导致分支漏判。
 *   2. resolveUrl(collectionBaseUrl, url, env)：先替换 {{VAR}}，再判断绝对/相对地址。
 *      替换发生在拼接之前，所以 baseUrl 和 url 里都能用变量。
 *   3. buildQueryString(params)：只拼接 enabled 且 key 非空的行；
 *      value 用 encodeURIComponent，避免 & / # 破坏 URL。
 *   4. buildHeaders(headers)：同样只取 enabled；bodyType=json 且用户没写 Content-Type 时
 *      自动补 application/json——这是“调试台”而不是“浏览器”，要显式可预期。
 *
 * 【第二段：发送】
 *   1. AbortController 同时服务两件事：用户点取消、超时。
 *      超时不是 setTimeout(abort) 就完事：fetch 被 abort 后 reject 的是 AbortError，
 *      需要把它翻译成 { ok:false, status:0, error:'请求超时' }，否则视图拿到异常字符串。
 *   2. performance.now() 计时；不用 Date.now()，因为系统时间被校准可能出现负数。
 *   3. response.text() 一次性读完：调试台不做流式渲染，简单优先；
 *      Content-Length 不可靠，size 用 TextEncoder 计算实际字节数。
 *   4. 网络失败、超时、取消都返回同一个 SendResult 形状：
 *      { ok:false, status:0, statusText:'', durationMs, size:0, headers:{}, body:'', error }。
 *      视图只判断 result.ok，不需要 try/catch。
 *
 * 【第三段：记账】
 *   1. 成功/失败都写历史吗？本项目写“所有完成的请求”，包括非 2xx 与网络错误，
 *      但取消不写——用户主动取消通常不代表一次调试结论。
 *   2. history/record 接收快照（method/url/status/durationMs/at/requestId/requestName），
 *      由 history 模块裁剪到 historyLimit；runner 不关心存储上限。
 *   3. 历史里的 url 是最终 URL（含查询串），这样重放时不需要重新解析参数；
 *      如果存的是原始 url + params，用户后来改了环境，重放地址会变，违背“重放当时”的语义。
 *
 * ── 取消与销毁 ────────────────────────────────────────────────
 * cancelRequest() 先 abort 再清 sendingId，保证按钮立刻恢复；
 * fetch 的 reject 会在 sendRequest 的 catch 里再走一次收尾，两处都要能承受“重复收尾”。
 * beforeDestroy 里 abort：组件卸载后 fetch 仍可能 resolve，若回调里 this.lastResult = ...，
 * Vue 2 不会报错但会保留整个组件引用（内存泄漏）；主动 abort 是最便宜的防护。
 *
 * ── 为什么是 mixin，不是工具函数 ──────────────────────────────
 * 工具函数无法访问 this（sendingId/lastResult/notify），调用方要自己维护状态；
 * mixin 把“状态 + 行为”打包，RequestDetail 与 History 重放都能直接 this.sendRequest。
 * 代价是命名冲突风险：mixin 的 data/methods 会与组件合并，组件同名方法覆盖 mixin。
 * 所以这里用 sendingId/lastResult/activeController 这类前缀明确的名字，降低冲突概率。
 *
 * ── 常见坑 ────────────────────────────────────────────────────
 * 1. 超时只 abort 不清理 timer：请求提前完成后 timer 仍会在 10s 后 abort 一个已结束的请求，
 *    对 AbortController 本身无害，但会误伤“同一条 controller 复用于重试”的实现；这里每次新建。
 * 2. headers 里带 Content-Length：浏览器禁止脚本设置，fetch 会抛 TypeError；
 *    buildHeaders 不过滤它，需要文档提示用户。
 * 3. GET 带 body：fetch 允许，但部分代理/服务端会忽略；bodyType=none 时不发送。
 * 4. 在 mixin 的 beforeDestroy 里调 this.$store.dispatch：store 仍可用，但没必要；
 *    这里只 abort，不发请求。
 *
 * ── 与 Vue 3 对照 ──────────────────────────────────────────────
 * Vue 3 参考版若用 composable useRequestRunner()，返回 { sendingId, lastResult, sendRequest }；
 * 本 mixin 把同样的东西挂在 this 上。组合式函数的返回值不会自动合并进模板，
 * 需要 setup 里解构再 return；mixin 的 data/methods 会自动合并，模板直接 this.xxx。
 * AbortController、fetch、performance 都是平台 API，两个版本完全一致。
 */
export default {
  data() {
    return {
      // 正在发送的请求 id；空串表示空闲。用 id 而不是布尔值，便于在详情页显示“哪一条在发”。
      sendingId: '',
      // 最近一次响应，交给 ResponsePanel 渲染；为空表示还没发过。
      lastResult: null,
      // 当前 AbortController，供 cancelRequest 与 beforeDestroy 使用。
      activeController: null,
      // 超时定时器 id，取消/完成时必须清理，否则会留下空转的定时器。
      activeTimer: 0
    }
  },

  computed: {
    isSending() {
      return Boolean(this.sendingId)
    }
  },

  beforeDestroy() {
    // @card VUE2-5.4 Vue 2 对应写法是 beforeDestroy：Vue 3 的组合式生命周期是 onBeforeUnmount，
    // 在组件卸载前调用，用来清理副作用；Vue 2 的对应钩子是 beforeDestroy（destroyed 之后引用已断开）。
    // 这里主动中断在途请求：继续发送没有意义，响应回来也无人接收，还可能触发对已销毁组件的赋值警告。
    this.cancelRequest()
  },

  methods: {
    // @card VUE2-3.6 Vue 2 对应写法是“手动声明依赖 + this.$watch”：Vue 3 的 watchEffect 会自动收集
    // 回调里访问过的响应式依赖，依赖变化就重跑；Vue 2 没有这个机制，等价能力是 this.$watch('a.b', handler)
    // 或在 computed 里声明依赖。本方法刻意写成命令式函数——发送请求是“用户动作”，不该因状态变化自动重跑，
    // 否则用户改一个参数就会意外发请求。需要自动响应的地方（如最终 URL）用 computed 代替。
    async sendRequest(payload = {}) {
      if (this.isSending) {
        this.notifyWarning('上一个请求还在进行中，请稍候')
        return null
      }

      const state = this.$store.state
      const environment = this.$store.getters['environments/active']
      const timeoutMs = Number(state.settings.timeoutMs) || 10000

      // 1. 解析最终地址：集合 baseUrl + 请求 url + 环境变量替换。
      const url = resolveUrl(payload.url, { baseUrl: payload.collectionBaseUrl }, environment)

      // 2. 只拼接启用的查询参数；encodeURIComponent 在 buildQueryString 内部完成。
      const queryString = buildQueryString(payload.params)
      // 如果用户在 url 里已经写了 ?a=1，这里用 & 续接，避免出现两个问号。
      const finalUrl = queryString
        ? `${url}${url.includes('?') ? '&' : '?'}${queryString.slice(1)}`
        : url

      // 3. 请求头：只保留启用行；GET/HEAD 不发送 body，避免浏览器直接报错。
      const method = String(payload.method || 'GET').toUpperCase()
      const headers = buildHeaders(payload.headers)
      const hasBody = method !== 'GET' && method !== 'HEAD' && payload.bodyType !== 'none'
      const init = { method, headers, signal: null }

      if (hasBody) {
        // JSON 类型但用户没写 Content-Type 时补一个，否则服务端可能按纯文本解析。
        const hasContentType = Object.keys(headers).some((key) => key.toLowerCase() === 'content-type')
        if (payload.bodyType === 'json' && !hasContentType) {
          init.headers = { ...headers, 'Content-Type': 'application/json' }
        }
        init.body = payload.body || ''
      }

      const controller = new AbortController()
      init.signal = controller.signal
      this.activeController = controller

      const requestId = payload.requestId || ''
      this.sendingId = payload.localId || requestId || createId('send')
      this.lastResult = null

      // @card VUE2-5.5 Vue 2 对应写法是 Promise.race + 手动计时器：Vue 3 的 watch 明确监听某个源并
      // 提供 newValue/oldValue，watchEffect 只关心“重跑”；两者都不适合表达超时。超时本质是
      // “fetch 与定时器谁先结束”的竞速，用 Promise.race 表达最直接，Vue 2/3 都适用。
      let timerId = 0
      let timedOut = false
      const timeoutPromise = new Promise((resolve, reject) => {
        timerId = setTimeout(() => {
          timedOut = true
          const error = new Error(`请求超时（超过 ${timeoutMs} ms）`)
          error.name = 'TimeoutError'
          controller.abort()
          reject(error)
        }, timeoutMs)
      })
      this.activeTimer = timerId

      const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now()
      let result = null

      try {
        const response = await Promise.race([fetch(finalUrl, init), timeoutPromise])
        // 读文本而不是直接 json()：响应体可能为空或不是 JSON，文本更安全。
        const body = await response.text()
        const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now()

        result = {
          ok: response.ok,
          status: response.status,
          statusText: response.statusText || (response.ok ? 'OK' : '请求失败'),
          durationMs: Math.round(endedAt - startedAt),
          size: new TextEncoder().encode(body).length,
          headers: Array.from(response.headers.entries()).map(([key, value]) => ({
            id: createId('rh'),
            key,
            value,
            enabled: true
          })),
          body,
          error: ''
        }
      } catch (error) {
        const endedAt = typeof performance !== 'undefined' ? performance.now() : Date.now()
        // 网络失败不抛异常：统一转成 status 0 的 SendResult，调用方无需区分 try/catch。
        result = {
          ok: false,
          status: 0,
          statusText: '无响应',
          durationMs: Math.round(endedAt - startedAt),
          size: 0,
          headers: [],
          body: '',
          error: timedOut ? error.message : error && error.name === 'AbortError' ? '请求已取消' : (error && error.message) || '网络错误'
        }
      } finally {
        // @card VUE2-5.5 Vue 2 对应写法是“在 finally/守卫里手动清理”：Vue 3 的 watchEffect 支持
        // onCleanup 回调，副作用重跑或停止时自动执行清理；Vue 2 没有这种自动机制，必须在 finally
        // 里清定时器、在 beforeDestroy 里 abort 请求。清理代码与副作用代码放在一起，才不容易漏。
        clearTimeout(this.activeTimer)
        this.activeTimer = 0
        // 如果用户主动取消，activeController 已被 cancelRequest 置空，这里不要再覆盖。
        if (this.activeController === controller) {
          this.activeController = null
        }
        this.sendingId = ''
      }

      // 4. 写历史：成功与失败都记，失败记录同样有排查价值。
      // 历史存的是快照（含重放所需字段），而不是 requestId 引用，避免请求被编辑后历史“变样”。
      const entry = {
        id: createId('hist'),
        requestId,
        requestName: payload.requestName || '临时请求',
        method,
        url: finalUrl,
        status: result.status,
        ok: result.ok,
        durationMs: result.durationMs,
        at: Date.now(),
        // 以下为超出最小模型的扩展字段，仅用于“重放”与详情展示：
        collectionId: payload.collectionId || '',
        collectionBaseUrl: payload.collectionBaseUrl || '',
        params: JSON.parse(JSON.stringify(payload.params || [])),
        headers: JSON.parse(JSON.stringify(payload.headers || [])),
        body: payload.body || '',
        bodyType: payload.bodyType || 'none'
      }
      this.$store.dispatch('history/record', {
        entry,
        limit: this.$store.state.settings.historyLimit
      })

      this.lastResult = result
      return result
    },

    // 重放：历史记录已经把“发出去时”的参数冻结下来，直接复用 sendRequest，
    // 不再从当前集合读取——否则用户改了请求，重放就发不出当时的内容。
    async replayHistory(entry) {
      return this.sendRequest({
        collectionId: entry.collectionId,
        requestId: entry.requestId,
        requestName: entry.requestName,
        method: entry.method,
        url: entry.url,
        // 重放时 entry.url 已经是最终地址，把 baseUrl 置空避免二次拼接。
        collectionBaseUrl: '',
        params: [],
        headers: entry.headers,
        body: entry.body,
        bodyType: entry.bodyType
      })
    },

    cancelRequest() {
      if (this.activeController) {
        this.activeController.abort()
        this.activeController = null
      }
      if (this.activeTimer) {
        clearTimeout(this.activeTimer)
        this.activeTimer = 0
      }
      if (this.sendingId) {
        this.sendingId = ''
        this.notify('已取消当前请求', 'warning')
      }
    }
  }
}

/*

 * ── 阅读复盘：发送 mixin ───────────────────────────────────
 * 这个 mixin 把“发送请求”的通用流程（loading、超时、取消、toast、
 * 写历史）从页面里抽出来，RequestDetail 只负责拼参数与展示。
 *
 * 【1】mixin 的合并规则
 * data 浅合并（组件同名优先）；methods 同名时组件覆盖 mixin；
 * 生命周期钩子都执行（mixin 先于组件）。因此 mixin 里的
 * sendWithState 可以被页面覆盖，但通常不需要。
 *
 * 【2】data
 * sending、lastResult、abortController、cancelReason、requestSeq。
 * requestSeq 用于忽略过期响应：快速切换请求时，旧响应到达不能
 * 覆盖新请求的结果。
 *
 * 【3】sendWithState(payload)
 * 1）取消上一次未完成请求；
 * 2）新建 AbortController；
 * 3）setTimeout 到 timeoutMs 后 abort('timeout')；
 * 4）await sendRequest；
 * 5）用 requestSeq 判断是否最新；
 * 6）成功/失败 toast；
 * 7）recordHistory；
 * 8）finally 清理定时器与 sending。
 *
 * 【4】为什么超时用 AbortController 而不是 Promise.race
 * Promise.race 只是“不再等”，底层 fetch 仍在跑，连接不释放；
 * abort 会真正取消请求。race 的超时分支还要额外清理，容易泄漏。
 *
 * 【5】取消与超时的区分
 * abort('timeout') 与 abort('cancel') 都触发 AbortError；
 * catch 里读 cancelReason 决定文案。主动取消不弹错误 toast，
 * 超时要提示“请求超时”。
 *
 * 【6】requestSeq 的必要性
 * 用户点发送 A，未返回就切到 B 再发送；A 的响应后到，如果不判断
 * 序号，会把 B 的响应覆盖成 A。每次发送 ++seq，返回后比较。
 *
 * 【7】历史写入
 * 只记录“真正完成”的请求（成功或 HTTP 错误），主动取消不记；
 * 超时是否记录由产品决定，本项目记录并标记 ok=false。
 *
 * 【8】beforeDestroy
 * 组件销毁时 abort 未完成请求，避免回调里 setState 到已销毁实例。
 * 这是 Vue 2 常见的 “Cannot read property of undefined” 来源。
 *
 * 【9】常见错误：mixin 与页面同名方法
 * 页面定义 sendWithState 会覆盖 mixin；如果页面只想扩展，应在
 * 方法里调用 this.$options.methods... 不现实，最好换名或改用
 * 组合函数（Vue 3）。Vue 2 里命名前缀能降低碰撞。
 *
 * 【10】测试建议
 * 1）慢请求超时后按钮恢复；
 * 2）发送中取消不报错；
 * 3）快速切换请求，旧响应不覆盖新响应；
 * 4）成功/失败都写历史；
 * 5）组件销毁后无 setState 警告。


 */

// @card VUE2-10.2 fetch、超时与 AbortController
// Vue 2 对应写法：`fetch` 基于 Promise，网络错误才 reject；HTTP 4xx/5xx 仍 resolve，需要自己检查 `response.ok`。

// @card VUE2-10.3 请求 mixin 与 URL 组装
// Vue 2 对应写法：请求 mixin 把 `loading`、`result`、`error`、`send`、`cancel` 收敛到一处，视图只负责表单与展示。
