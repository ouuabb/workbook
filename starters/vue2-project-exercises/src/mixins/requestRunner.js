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

  // TODO [阶段 9 · 生命周期与清理] @todo VUE2-5.5
  // 目标：在 beforeDestroy 里中断在途请求并清掉超时定时器，避免已销毁组件再被赋值
  // 输入：组件即将销毁；this.activeController / this.activeTimer / this.sendingId
  // 输出：调用 this.cancelRequest()（内部 abort + clearTimeout + 清 sendingId）；之后不再有 setData
  // 验收：发送慢请求后立刻切走页面，控制台没有对已销毁实例赋值的警告；Network 里请求状态为 canceled
  // 提示：beforeDestroy 是最后一个能安全访问 this 的钩子；不要在这里 dispatch 写历史，取消本来就不记账
  // 占位：钩子为空，离开页面后请求仍会回来并写 this.lastResult。
  beforeDestroy() {},

  methods: {
  // 会在回调里自动收集访问过的响应式源，重跑前执行 onCleanup；Vue 2 只能显式写 $watch('a.b', handler)
  // 并保存 unwatch，在 beforeDestroy 手动调用。正因为如此，本 mixin 不把发送写成 watchEffect——
  // 参数变化就自动发请求会让用户困惑；清理责任落在 cancelRequest 与 beforeDestroy 上。
    // 回调里访问过的响应式依赖，依赖变化就重跑；Vue 2 没有这个机制，等价能力是 this.$watch('a.b', handler)
    // 或在 computed 里声明依赖。本方法刻意写成命令式函数——发送请求是“用户动作”，不该因状态变化自动重跑，
    // 否则用户改一个参数就会意外发请求。需要自动响应的地方（如最终 URL）用 computed 代替。
    // TODO [阶段 5 · 发送与响应] @todo VUE2-10.2
    // 目标：实现一次完整的发送——变量替换、查询串与请求头拼接、AbortController + 超时、耗时/大小统计、写历史
    // 输入：payload(url、collectionBaseUrl、method、params、headers、body、bodyType、requestId、requestName、collectionId)、环境变量、settings.timeoutMs
    // 输出：{ ok, status, statusText, durationMs, size, headers, body, error }，并 dispatch('history/record', { entry, limit })
    // 验收：httpbin GET /get 返回 200 且 statusText 为 OK；超时设为 1ms 时返回 ok:false、status:0，error 含“超时”；历史新增一条且重放可用
    // 提示：start() 里先 cancelRequest() 取消上一次请求（对应 Vue 3 watchEffect 的 onCleanup）；再 resolveUrl + buildQueryString/buildHeaders；fetch 与 setTimeout(reject) 用 Promise.race；finally 里 clearTimeout 并清 sendingId
    async sendRequest(payload = {}) {
      // 占位：不真正发请求，返回固定形状，保证响应面板能渲染、页面能打开。
      void payload
      this.lastResult = {
        ok: false,
        status: 0,
        statusText: '未实现',
        durationMs: 0,
        size: 0,
        headers: [],
        body: '',
        error: 'TODO：实现 sendRequest（阶段 5）'
      }
      return this.lastResult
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
 * @card VUE2-10.3 请求 mixin：Vue 2 用 mixins: [requestRunner] 把 sendRequest/cancelRequest 合并进组件，方法里的 this 指向组件实例。
 * URL 由 resolveUrl + buildQueryString 组装，mixin 只依赖注入的 data/methods，不引入组合式 API。
 */
