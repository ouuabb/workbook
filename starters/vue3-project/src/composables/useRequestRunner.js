/**
 * 本文件教什么：
 *   1. 一个「可复用发送器」hook：loading 状态、结果、错误、取消、URL 预览全部封在函数里，
 *      页面只负责调用 `send()` 与展示返回值。
 *   2. `shallowRef` 的边界：响应体是整体替换的大字符串，不需要深层代理，浅层 ref 更省。
 *   3. `watchEffect` 自动收集依赖 + `onCleanup` 清理上一次副作用（这里用来做输入防抖）。
 *   4. `watch` 返回的停止函数，以及「组件内自动停止」的规则。
 *   5. mitt 事件总线：发送完成后广播 `request:sent`，让不相关的页面（工作台）也能收到。
 * API / 语法最小用法：
 *   ```js
 *   const runner = useRequestRunner({ preview: () => ({ url, baseUrl, params }) })
 *   const res = await runner.send(request, { baseUrl, requestName: '回显查询参数' })
 *   runner.loading.value // 发送中
 *   ```
 * 在数据流里起什么作用：
 *   发送链路的编排层：把草稿 + 集合 baseUrl + 激活环境变量交给 api/http.js 组装并发送，
 *   拿到 SendResult 后 ① 写历史 ② 广播事件 ③ 更新本 hook 的 result/error 供响应面板渲染。
 *   它不碰 DOM，也不决定提示文案，这些留给页面。
 * 常见错误：
 *   1. 在 hook 外面直接 `fetch` 后忘了写历史 → 历史页与实际操作对不上。
 *   2. 组件卸载时不取消请求 → 请求回来后写进已卸载组件的状态，出现内存泄漏告警。
 *   3. `watchEffect` 里不写清理函数 → 连续输入时每一个「防抖定时器」都会存活到超时。
 *   4. 并发发送时不取消上一次 → 两次响应乱序覆盖，页面显示的可能不是最后一次的结果。
 * 相关文件：
 *   src/api/http.js（URL 组装与 fetch）、src/stores/history.js（写历史）、
 *   src/stores/environments.js（变量来源）、src/stores/settings.js（超时）、
 *   src/views/RequestDetailView.vue / DashboardView.vue / HistoryView.vue（调用方）。
 * 阅读顺序：
 *   api/http.js → composables/useRequestRunner.js → components/ResponsePanel.vue
 *   → views/RequestDetailView.vue。
 */
// ────────────────────────────────────────────────────────────
// 发送器组合函数说明
// 把「发一次请求」的所有状态与副作用收在一个函数里，页面只调用它
// ────────────────────────────────────────────────────────────
//
// 【一、返回什么】
// 1. 状态：loading、error、result、urlPreview、staleReason、lastCurl。
// 2. 方法：send、cancel、reset。
// 3. 全部是 ref/computed，页面解构后即可使用。
//
// 【二、send 做了什么】
// 1. 取消上一次未完成的请求，避免结果乱序。
// 2. 组装参数，调 sendRequest。
// 3. 统一处理成功/失败/取消三种分支。
// 4. 写入历史，并广播「有新请求」事件给工作台。
// 5. 返回归一化结果，方便调用方再提示。
//
// 【三、取消】
// 1. cancel 只中止当前 controller。
// 2. 中止被识别为「已取消」，不显示成红色错误。
//
// 【四、preview】
// 1. 传入的 getter 决定「实际 URL」怎么算。
// 2. 带防抖，避免每次按键都重算并重渲染。
// 3. 结果过期时置 staleReason，提示用户重发。
//
// 【五、常见错误】
// 1. 多个组件各自 new 一个 runner 却共享全局 loading。
// 2. 不在组件卸载时取消，结果回来时组件已销毁。
//
// ────────────────────────────────────────────────────────────

import { onUnmounted, ref, shallowRef, watch, watchEffect } from 'vue'
import mitt from 'mitt'

import { buildRequestUrl, prepareRequest, sendRequest, toCurl } from '@/api/http'
import { useEnvironmentsStore } from '@/stores/environments'
import { useHistoryStore } from '@/stores/history'
import { useSettingsStore } from '@/stores/settings'

/**
 * 事件总线单例。
 * 为什么用 mitt 而不是继续用 props/emit：发送动作发生在请求详情页，
 * 但「本次会话发送了几次」要显示在工作台，两者没有父子关系。
 */
export const requestBus = mitt()

// 预览防抖时长：输入 URL 时不要每敲一个字符就重算一次。
const PREVIEW_DEBOUNCE = 120

/**
 * @impl VUE3-9.1.1 这里实现了自定义 hooks：useRequestRunner 是普通函数，
 * 内部组合 ref/shallowRef/watch/watchEffect 与三个 store，对外只暴露状态与方法。
 * 页面看不出 fetch 细节，换一个实现（比如加缓存）也不需要改任何视图。
 *
 * @param {{ preview?: () => { url?: string, baseUrl?: string, params?: Array } }} options
 *   preview：返回当前草稿的可读函数。hook 用它重算 URL 预览；
 *   传函数而不是传值，是为了让 watchEffect 能追踪到草稿内部的响应式字段。
 * @returns {object} 发送器实例
 */
export function useRequestRunner(options = {}) {
  /**
   * @impl VUE3-9.1.2 这里说明了 hooks 的调用时机：本函数注册了 onUnmounted，
   * 必须在组件的 setup 同步执行阶段调用（页面顶层直接 `useRequestRunner(...)`）。
   * 放到 setTimeout、Promise.then 或事件回调里调用，生命周期钩子会挂不到当前组件上，
   * Vue 会告警且卸载时不会自动清理。
   */

  const loading = ref(false)
  const error = ref('')

  /**
   * @impl VUE3-2.2.6 这里实现了 shallowRef 的边界：SendResult 每次都是整体替换的对象，
   * 页面只需要「换了一个新结果」这一次通知，不需要对 body 字符串做深层代理。
   * 大响应体（几百 KB JSON）用 ref 会带来无意义的 Proxy 包装，shallowRef 只代理最外层。
   */
  const result = shallowRef(null)

  // 发送前的 URL 预览：由 watchEffect 根据草稿 + 环境变量算出，供页面展示「实际会打到哪」。
  const urlPreview = ref('')

  // 最近一次发送对应的 curl，响应面板的「复制 curl」用。
  const lastCurl = ref('')

  // 环境切换后旧响应的说明（不清空结果，只提示它来自旧环境）。
  const staleReason = ref('')

  // 当前在途请求的控制器：用于「取消」按钮与组件卸载清理。
  let controller = null

  const environments = useEnvironmentsStore()
  const history = useHistoryStore()
  const settings = useSettingsStore()

  /**
   * @impl VUE3-4.2.1 这里实现了 watchEffect 是什么：建立时立即执行一次，
   * 自动收集回调里读到的响应式依赖（草稿的 url/baseUrl/params 与激活环境变量），
   * 依赖变化就重跑，不需要像 watch 那样显式列出数据源。
   *
   * @impl VUE3-4.2.3 这里实现了 watchEffect 的清理函数：每次重跑前先清掉上一次的防抖定时器，
   * 保证「最后一次输入」才会真正更新预览；组件卸载或重跑时 onCleanup 都会被调用。
   */
  watchEffect((onCleanup) => {
    const readDraft = options.preview
    if (typeof readDraft !== 'function') return
    const handle = setTimeout(() => {
      const draft = readDraft() ?? {}
      urlPreview.value = buildRequestUrl({
        url: draft.url,
        baseUrl: draft.baseUrl,
        params: draft.params,
        variables: environments.variables,
      })
    }, PREVIEW_DEBOUNCE)
    // 清理只负责取消上一轮，不修改任何响应式状态。
    onCleanup(() => clearTimeout(handle))
  })

  /**
   * @impl VUE3-4.1.8 这里实现了 watch 的停止函数：watch 的返回值是一个 stop 函数。
   * 在组件 setup 内创建的 watch 会随组件卸载自动停止，所以页面里通常不需要手动调用；
   * 但本 hook 也可能被非组件代码（脚本、测试）使用，那时没有组件作用域可挂，必须手动 stop，
   * 因此把它作为 `stop()` 暴露出去。
   */
  const stopEnvironmentWatch = watch(
    () => environments.activeId,
    () => {
      // 已经拿到响应时，切换环境会让结果「过期」——保留内容但提示来源，比直接清空更有用。
      if (result.value) staleReason.value = '已切换环境，下面这份响应来自切换前的环境'
    },
  )

  /**
   * 取消当前在途请求。
   * AbortController 的 abort 会让 fetch 以 AbortError 结束，api 层会把它归一成
   * `{ ok:false, status:0, error:'请求已取消' }`，页面不会收到异常。
   */
  function cancel() {
    if (controller) {
      controller.abort()
      controller = null
    }
  }

  /**
   * 发送请求。
   * @param {object} request 形状与数据模型里的 Request 一致（method/url/headers/params/body/bodyType）
   * @param {{ baseUrl?: string, requestId?: string, requestName?: string }} [meta]
   * @returns {Promise<object>} SendResult
   */
  async function send(request, meta = {}) {
    const { baseUrl = '', requestId = '', requestName = '快速发送' } = meta

    // 并发保护：上一笔还在飞就取消掉，避免两次响应乱序覆盖界面。
    cancel()

    const prepared = prepareRequest({
      request,
      baseUrl,
      variables: environments.variables,
    })

    controller = new AbortController()
    loading.value = true
    error.value = ''
    staleReason.value = ''
    lastCurl.value = toCurl({
      method: prepared.method,
      url: prepared.url,
      headers: request.headers,
      body: prepared.body,
    })

    try {
      const response = await sendRequest({
        method: prepared.method,
        url: prepared.url,
        headers: request.headers,
        body: request.body,
        bodyType: request.bodyType,
        timeoutMs: settings.timeoutMs,
        signal: controller.signal,
      })

      // 整体替换：shallowRef 只关心 .value 是否换了一个新对象，正是这里的用法。
      result.value = response
      if (response.error) error.value = response.error

      // 写历史：即使失败也记一条（status 0 + error），历史页才能反映真实的尝试。
      const entry = history.add({
        requestId,
        requestName,
        method: prepared.method,
        url: prepared.url,
        status: response.status,
        ok: response.ok,
        durationMs: response.durationMs,
      })

      // 广播：工作台用它统计「本次会话发送次数」，ToastHost 之外的页面都能订阅。
      requestBus.emit('request:sent', {
        id: entry.id,
        ok: response.ok,
        status: response.status,
        method: prepared.method,
        url: prepared.url,
        durationMs: response.durationMs,
        requestName,
      })

      return response
    } finally {
      // 无论成功、失败还是取消，都要复位 loading 并释放控制器。
      loading.value = false
      controller = null
    }
  }

  /**
   * 清空上一次响应（切换请求时调用，避免旧响应看起来像新请求的结果）。
   */
  function reset() {
    result.value = null
    error.value = ''
    staleReason.value = ''
  }

  /**
   * 手动停止本实例创建的全部副作用。
   * 组件内使用时一般不需要调用；非组件场景（脚本、路由守卫）必须调用。
   */
  function stop() {
    stopEnvironmentWatch()
    cancel()
  }

  /**
   * @impl VUE3-5.1.4 这里实现了 onUnmounted 与清理：组件卸载时取消在途请求。
   * 不清理的后果是请求返回后仍然写入已卸载组件的状态，开发环境会看到
   * 「onUnmounted 之后仍在更新响应式数据」的告警，线上则是纯粹的内存泄漏。
   */
  onUnmounted(() => {
    stop()
    requestBus.emit('runner:disposed', { reason: 'unmounted' })
  })

  return {
    loading,
    error,
    result,
    urlPreview,
    lastCurl,
    staleReason,
    send,
    cancel,
    reset,
    stop,
  }
}
