/**
 * 阶段 02-workbench · 请求工作台
 *
 * 【本文件在教什么】
 * 一个“带副作用”的 composable 完整长什么样：它把 fetch、取消、超时、计时、错误文案、卸载清理
 * 这些与页面无关的细节收进一个函数，页面只拿四个只读状态 + 两个动作。
 * 这里同时是生命周期钩子的实战点：`onUnmounted(stop)` 保证离开页面时请求被 abort、计时器被清掉。
 * 另外演示了一个反直觉的事实：写 composable 时“返回 ref 给页面、内部保留普通变量”，
 * 可以让页面拿到响应式状态，却不必关心 controller、timer 这些不需要渲染的东西。
 *
 * 【API 最小用法】
 *   const { loading, response, error, elapsed, send, stop } = useRequestRunner()
 *   await send({ method: 'GET', url: 'https://example.com', headers: [{ key, value }], body: '', timeout: 10000 })
 *   - ref(x) 创建响应式状态；脚本里读写要 .value，模板自动解包。
 *   - AbortController：`const c = new AbortController()` → fetch(..., { signal: c.signal }) → c.abort() 中断。
 *   - onUnmounted(fn)：组件卸载时执行 fn，用来清理“不属于 Vue 的”资源。
 *
 * 【在本项目的数据流】
 *   HomeView.vue 的 submit()
 *     → 组装 { method, url: resolvedUrl, headers: draft.headers, body: draft.body, timeout: 设置里的毫秒数 }
 *     → send()：先停掉上一次请求 → 清空旧响应 → loading = true → 每 100ms 刷新 elapsed
 *     → fetch 成功：response.value = { status, statusText, headers, body, raw }
 *     → ResponsePanel 通过 props 读 loading / error / response / elapsed 渲染
 *     → submit() 里再用 historyStore.record() 把这次请求写进历史（所以历史里也有状态码和耗时）
 *   数据是“一次性”的：每次 send 都会把上一次的响应清空，不做请求缓存——这正是调试台要的行为。
 *
 * 【常见错误】
 *   1. 在组件外调用 `useRequestRunner()`：没有当前组件实例，onUnmounted 会警告且不生效，离开页面后请求继续跑。
 *   2. 只 abort 不清定时器：请求停了，但 setInterval 还在每 100ms 改 elapsed，组件已卸载会白白消耗。
 *   3. 把 signal 传成 `controller.signal()`（多写括号）：signal 是属性不是方法。
 *   4. GET 请求带 body：浏览器会抛 “Request with GET/HEAD method cannot have body”，所以这里显式判断并在 GET/HEAD 时传 undefined。
 *   5. 不 try/catch 就 await fetch：网络错误会变成未处理的 Promise rejection，页面只会一直 loading。
 *   6. 以为超时是 fetch 自带的：fetch 没有 timeout 选项，这里用 `setTimeout(() => controller.abort())` 自己实现。
 *   7. 以为 response.ok 有被用到：本调试台故意把 4xx/5xx 也当“有响应”显示出来（调试台要看到错误状态码），
 *      所以没有检查 ok，而是用 statusClass 上色。
 *   8. 连续快速点两次“发送”的已知边界：第一次被 abort 后，它的 catch 可能在第二次请求开始之后才执行，
 *      一度把 error 写成“请求已取消”。生产级实现会给每次请求编号，只接受最新一次的结果；这里保留原样便于观察竞态。
 *
 * 【阅读顺序】
 *   先读 format.js（入参里的 headers/body 怎么来的）→ 本文件（请求怎么发、怎么取消）
 *   → ResponsePanel.vue（结果怎么显示）→ HomeView.vue 的 submit()（谁调用 send）
 *   → 07-feedback/ToastHost.vue（另一种 cleanup：解绑事件订阅）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的自定义 hooks 如何复用逻辑](https://cordis.234.wiki/notes/5fe93aaa-401f-4749-b575-fc7b98560e39)
 *   - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 *   - [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
 */

/*
 * 知识卡片（会重复出现）
 *
 * onUnmounted 在组件卸载时执行，用来取消请求、清计时器、解绑事件。
 * AbortController 的 signal 传给 fetch；调用 abort() 会抛出 AbortError。
 * 请求状态和响应状态都放在 composable 里，页面只负责触发和展示。
 */

import { onUnmounted, ref } from 'vue'
import { toHeaderObject } from './format.js'

/**
 * 发送请求的 composable。
 *
 * 为什么单独抽出来？
 * - fetch、AbortController、计时器、错误处理不属于页面；
 * - 页面只关心“开始、取消、结果”；
 * - onUnmounted 在这里统一清理，避免离开页面后请求还在跑。
 */
export function useRequestRunner() {
  // 四个 ref 是“页面需要看到的”全部状态；它们由本函数创建，所以每个使用者各有一份，互不干扰。
  const loading = ref(false)
  const response = ref(null)
  const error = ref('')
  const elapsed = ref(0)

  // 下面四个是普通变量而不是 ref：它们只在函数内部用，不参与渲染，做成 ref 反而会增加无谓的依赖追踪。
  // controller 对应“当前这一次”请求，重复 send 时旧的那个会被 abort。
  let controller = null
  let tickTimer = null
  let timeoutTimer = null
  // performance.now() 是高精度单调时钟，比 Date.now() 更适合测耗时（不受系统时间调整影响）。
  let startedAt = 0

  // 两个计时器共用一份清理逻辑：先判空再清，最后置 null，避免重复 clear 和“清完还以为在跑”。
  function clearTimers() {
    if (tickTimer) clearInterval(tickTimer)
    if (timeoutTimer) clearTimeout(timeoutTimer)
    tickTimer = null
    timeoutTimer = null
  }

  // 主动停止：abort 会让 fetch 的 Promise 以 AbortError 拒绝，catch 里会把它翻译成用户能看懂的文案。
  // 注意 controller 置 null 在 abort 之后，这样即使 abort 同步触发了回调，也不会拿到半截状态。
  function stop() {
    controller?.abort()
    controller = null
    clearTimers()
    loading.value = false
  }

  async function send({ method = 'GET', url, headers = [], body = '', timeout = 10000 }) {
    // 第一件事总是“停掉上一次”：否则同时存在两个 controller，旧请求的响应可能后到并覆盖新结果。
    stop()
    // 清空上一次的结果，避免“新请求还没回来，页面还显示旧响应”的错觉。
    response.value = null
    error.value = ''
    elapsed.value = 0
    loading.value = true
    startedAt = performance.now()

    // 每 100ms 刷新一次耗时，让用户看到“还在跑、跑了多久”；100ms 是视觉流畅与开销的折中。
    tickTimer = setInterval(() => {
      elapsed.value = Math.round(performance.now() - startedAt)
    }, 100)

    // 每次请求一个全新的 AbortController；signal 交给 fetch，abort() 由“停止按钮”或超时定时器触发。
    controller = new AbortController()
    timeoutTimer = setTimeout(() => controller?.abort(), timeout)

    try {
      const responseObject = await fetch(url, {
        method,
        // headers 在页面里是 [{key,value}] 数组（方便编辑），发给 fetch 前要转成普通对象。
        headers: toHeaderObject(headers),
        // GET/HEAD 不允许带 body：这里传 undefined 而不是空串，空串也会被浏览器当成“有 body”。
        body: ['GET', 'HEAD'].includes(method) ? undefined : body || undefined,
        signal: controller.signal,
      })

      // 先按文本读，再尝试 JSON.parse：这样 HTML、纯文本、JSON 三种响应都能显示，不会因为 parse 失败丢掉内容。
      const text = await responseObject.text()
      let parsed = text
      try {
        parsed = text ? JSON.parse(text) : null
      } catch {
        // 不是 JSON 就保留纯文本。
      }

      // 这里刻意不检查 responseObject.ok：调试台要把 4xx/5xx 也展示出来，颜色交给 statusClass 判断。
      response.value = {
        status: responseObject.status,
        statusText: responseObject.statusText,
        // Headers 是迭代器，Object.fromEntries 才能把它变成模板里能直接取键的对象。
        headers: Object.fromEntries(responseObject.headers.entries()),
        body: parsed,
        raw: text,
      }
    } catch (cause) {
      // AbortError 有两个来源：用户点停止、超时定时器。对用户来说都是“这次请求结束了”，所以合并成一句文案。
      error.value =
        cause.name === 'AbortError' ? '请求已取消，或超过设定时间。' : cause.message || String(cause)
    } finally {
      // 无论成功、失败、取消都走这里：清定时器、补一次精确耗时、收尾 loading。
      // 这些代码必须放在 finally，否则 catch 分支里 loading 会永远是 true。
      clearTimers()
      elapsed.value = Math.round(performance.now() - startedAt)
      loading.value = false
      controller = null
    }
  }

  // 组件销毁时自动取消；这是生命周期最常见的清理动作之一。
  // 注意：必须在组件 setup 期间调用本 composable，onUnmounted 才能注册到正确的实例上。
  onUnmounted(stop)

  // 只暴露状态和动作，不把 controller / 计时器这些内部细节漏给页面。
  return { loading, response, error, elapsed, send, stop }
}
