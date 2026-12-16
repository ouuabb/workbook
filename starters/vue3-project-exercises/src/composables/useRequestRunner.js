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
// [专项卡] 先读专项卡 VUE3-12.6.3、VUE3-11.5.2。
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
 * 自定义 hooks：useRequestRunner 是普通函数，内部组合 ref/shallowRef/watch/watchEffect 与三个 store，
 * 对外只暴露状态与方法。页面看不出 fetch 细节，换实现（比如加缓存）也不用改任何视图。
 *
 * @param {{ preview?: () => { url?: string, baseUrl?: string, params?: Array } }} options
 *   preview：返回当前草稿的可读函数。hook 用它重算 URL 预览；
 *   传函数而不是传值，是为了让 watchEffect 能追踪到草稿内部的响应式字段。
 * @returns {object} 发送器实例
 */
export function useRequestRunner(options = {}) {
/**
 * @card VUE3-9.1.2 hooks 的调用时机：本函数注册了 onUnmounted，必须在组件 setup 的同步阶段调用
 * （页面顶层直接 useRequestRunner(...)）。放到 setTimeout / Promise.then / 事件回调里调用，
 * 生命周期钩子挂不到当前组件上，Vue 会告警且卸载时不会自动清理。
 */

  const loading = ref(false)
  const error = ref('')

// TODO [阶段 5 · 发送与响应] @todo VUE3-2.2.6
// 目标：用 shallowRef 承载 SendResult：只关心「换了一个新对象」，不对 body 字符串做深层代理
// 输入：每次请求返回的整体对象 { ok, status, body, headers, durationMs, size }
// 输出：result 是浅层 ref；赋值必须整体替换 result.value = response
// 验收：请求成功后响应面板显示 body；控制台里 result.value 不会被 Proxy 包住（用 shallowRef 时 __v_isShallow 为 true）
// 提示：大响应体（几百 KB JSON）用 ref 会带来无意义的深层 Proxy；shallowRef 只代理最外层
// 占位实现：暂时用 ref（能跑，但大响应体多一层 Proxy），练习时改成 shallowRef(null)。
const result = ref(null)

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

// TODO [阶段 5 · 发送与响应] @todo VUE3-4.2.3
// 目标：用 watchEffect 维护 URL 预览：自动收集草稿字段与环境变量的依赖，并给「最后一次输入」做防抖
// 输入：options.preview()（读草稿的 url/baseUrl/params）、environments.variables
// 输出：urlPreview 随输入更新；只有最后一轮会真正写入；重跑或卸载时清掉上一轮的定时器
// 验收：慢慢敲 URL，预览最后才更新；快速连敲不会出现中间态的预览残留；切到别的页面不再有定时器泄漏
// 提示：watchEffect((onCleanup) => { const h = setTimeout(...); onCleanup(() => clearTimeout(h)) })；
//       清理函数只负责取消上一轮，不要动响应式状态
// 占位实现：立即重算、不防抖也不清理（输入每个字符都会刷新预览）。
watchEffect(() => {
  const readDraft = options.preview
  if (typeof readDraft !== 'function') return
  const draft = readDraft() ?? {}
  urlPreview.value = buildRequestUrl({
    url: draft.url,
    baseUrl: draft.baseUrl,
    params: draft.params,
    variables: environments.variables,
  })
})

// TODO [阶段 5 · 发送与响应] @todo VUE3-4.1.8
// 目标：把 watch 的返回值（stop 函数）保存下来并通过 hook 的 stop() 暴露出去
// 输入：() => environments.activeId
// 输出：切换环境时若已有响应，给 staleReason 一句「来自切换前的环境」的提示；stop() 能停掉这个 watcher
// 验收：发完请求后切环境，响应面板出现过期提示；卸载/调用 stop() 后切环境不再改状态
// 提示：const stopX = watch(...) 得到的才是停止函数；组件内创建的 watcher 卸载会自动停，但 hook 也可能在非组件场景使用
// 占位实现：不监听环境切换，staleReason 永远为空（页面正常打开）。
const stopEnvironmentWatch = () => {}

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
 * TODO [阶段 5 · 发送与响应] @todo VUE3-9.1.1
 * 目标：用自定义 hooks 暴露的 send() 完成一次发送：拼 URL（含环境变量替换）→ fetch（带超时与取消）
 *       → 写响应与历史 → 广播 request:sent；并发时先取消上一笔。
 * 输入：request { method, url, headers, params, body, bodyType }；meta { baseUrl, requestId, requestName }
 * 输出：Promise<SendResult { ok, status, statusText, durationMs, size, headers, body, error? }>；
 *       同时更新 result / error / lastCurl / loading，并 history.add(...) 一条
 * 验收：httpbin GET /get 返回 200 且历史新增一条；1ms 超时返回 ok:false、status:0 且历史也写一条；
 *       连点两次发送时前一笔被 abort、后一笔结果生效
 * 提示：先用 environments.variables 做 {{VAR}} 替换再拼参数；AbortController 与 settings.timeoutMs 一起传给 api 层；
 *       写历史要放在 try/finally 之外的那条路径上，失败也算一次尝试
 *
 * 占位实现：直接返回一个「未实现」的 SendResult，不发请求、不写历史（页面仍可打开）。
 */
async function send() {
  const response = {
    ok: false,
    status: 0,
    statusText: '未实现',
    durationMs: 0,
    size: 0,
    headers: {},
    body: '',
    error: '练习 9.1.1：发送尚未实现',
  }
  error.value = response.error
  result.value = response
  return response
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

// TODO [阶段 5 · 发送与响应] @todo VUE3-5.1.4,// 目标：组件卸载时做清理：取消在途请求，并广播 runner:disposed 事件,// 输入：当前 composable 实例的 controller、requestBus,// 输出：卸载后不再有请求回写已卸载组件；订阅方收到 runner:disposed,// 验收：发送中切走页面，控制台不出现「onUnmounted 之后仍在更新响应式数据」的告警；工作台的发送计数在离开后不再增长,// 提示：onUnmounted 是"清理"的统一入口，里面调 stop() 即可；不清理的后果是内存泄漏 + 状态回写已卸载组件,// 占位实现：卸载时什么都不做（练习时补 onUnmounted(() => { stop(); requestBus.emit('runner:disposed', { reason: 'unmounted' }) })）。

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
