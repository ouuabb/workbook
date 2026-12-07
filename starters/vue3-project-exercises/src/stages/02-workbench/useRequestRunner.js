/**
 * 阶段 02-workbench · 请求工作台
 *
 * 本文件职责：请求执行器：fetch、AbortController、超时、计时和卸载清理。
 * 本阶段目标：完成“填写请求 → 发送 → 展示响应 → 保存到集合”的主流程。
 * 关键知识点：ref / reactive、toRefs、computed、watch / watchEffect、生命周期、模板 ref、v-model / $attrs、props / emits、具名插槽
 * 阅读顺序：HomeView.vue → useRequestRunner.js → ResponsePanel.vue → AppInput.vue → KeyValueEditor.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 ref 是什么](https://cordis.234.wiki/notes/9b581499-812c-413f-84e2-635201f7f6b1)
 * - [Vue 3 的 reactive 是什么](https://cordis.234.wiki/notes/cb772820-6e13-45c1-8717-e16ee464194c)
 * - [Vue 3 的 ref 与 reactive 对比](https://cordis.234.wiki/notes/db6a35d7-0c01-443e-ad68-97c82e3d2a40)
 * - [Vue 3 的 toRef 与 toRefs 是什么](https://cordis.234.wiki/notes/a94b9655-fe7d-4737-be14-504a49bb70ef)
 * - [Vue 3 的 computed 是什么](https://cordis.234.wiki/notes/f8789082-9c03-4e60-a5cc-1e33f30816d1)
 * - [Vue 3 的 watch 是什么](https://cordis.234.wiki/notes/332e6f29-a0d9-4ec8-95c2-9da024c088a6)
 * - [Vue 3 的 watchEffect 是什么](https://cordis.234.wiki/notes/7ae8aace-3f74-4e00-a06b-932ad694204d)
 * - [Vue 3 的生命周期钩子是什么](https://cordis.234.wiki/notes/86c236a4-790e-4090-97ec-557ff4115e35)
 * - [Vue 3 的 ref 如何获取 DOM 与组件实例](https://cordis.234.wiki/notes/ac92f87e-ef37-4a94-a8e5-fa564970bec6)
 * - [Vue 3 组件通信：props 与自定义事件](https://cordis.234.wiki/notes/c38a3444-1abd-46bb-87ec-62d874d605ef)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 * - [Vue 3 的 slots 是什么](https://cordis.234.wiki/notes/b5297117-c826-4d75-87b0-548932c6d14b)
 *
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
  const loading = ref(false)
  const response = ref(null)
  const error = ref('')
  const elapsed = ref(0)

  let controller = null
  let tickTimer = null
  let timeoutTimer = null
  let startedAt = 0

  function clearTimers() {
    if (tickTimer) clearInterval(tickTimer)
    if (timeoutTimer) clearTimeout(timeoutTimer)
    tickTimer = null
    timeoutTimer = null
  }

  function stop() {
    controller?.abort()
    controller = null
    clearTimers()
    loading.value = false
  }

  async function send({ method = 'GET', url, headers = [], body = '', timeout = 10000 }) {
    stop()
    response.value = null
    error.value = ''
    elapsed.value = 0
    loading.value = true
    startedAt = performance.now()

    tickTimer = setInterval(() => {
      elapsed.value = Math.round(performance.now() - startedAt)
    }, 100)

    controller = new AbortController()
    timeoutTimer = setTimeout(() => controller?.abort(), timeout)

    try {
      const responseObject = await fetch(url, {
        method,
        headers: toHeaderObject(headers),
        body: ['GET', 'HEAD'].includes(method) ? undefined : body || undefined,
        signal: controller.signal,
      })

      const text = await responseObject.text()
      let parsed = text
      try {
        parsed = text ? JSON.parse(text) : null
      } catch {
        // 不是 JSON 就保留纯文本。
      }

      response.value = {
        status: responseObject.status,
        statusText: responseObject.statusText,
        headers: Object.fromEntries(responseObject.headers.entries()),
        body: parsed,
        raw: text,
      }
    } catch (cause) {
      error.value =
        cause.name === 'AbortError' ? '请求已取消，或超过设定时间。' : cause.message || String(cause)
    } finally {
      clearTimers()
      elapsed.value = Math.round(performance.now() - startedAt)
      loading.value = false
      controller = null
    }
  }

  // 组件销毁时自动取消；这是生命周期最常见的清理动作之一。
  onUnmounted(stop)

  return { loading, response, error, elapsed, send, stop }
}

/*
 * 练习指导 · 阶段 02（本文件已完成，是“组合式函数”的样板）
 *
 * 本文件练什么：把 fetch、取消、超时、计时从页面里抽出来，页面只拿状态和动作。
 *
 * 你调用时要知道的契约：
 *   send({ method, url, headers, body, timeout }) → Promise<void>
 *     - headers 是 KeyValueEditor 的数组（不是普通对象），内部用 toHeaderObject 转；
 *     - GET/HEAD 不发送 body；timeout 到点会 abort；
 *     - 不 throw：失败写进 error.value，页面照常渲染；
 *     - 每次 send 内部先 stop()，所以并发点击不会留下旧请求。
 *   stop() → void：取消进行中的请求并清计时器。
 *   返回的 loading / response / error / elapsed 都是 ref：
 *     response.value = { status, statusText, headers, body, raw }。
 *
 * 在 HomeView 里怎么用：
 *   const { loading, response, error, elapsed, send, stop } = useRequestRunner()
 *   按钮 loading 时显示“停止”，点击调用 stop()；否则 submit() 里 await send(...)。
 *   只有 response.value 存在才写历史（取消/超时不算成功）。
 *
 * 验收：
 *   - 断网或填错域名：error 显示 fetch 的错误文本，页面不白屏；
 *   - timeout 设 1000，请求慢接口：约 1 秒后 error 显示“请求已取消，或超过设定时间。”；
 *   - 发送中切走页面：请求被 onUnmounted 取消，控制台无 “state update on unmounted”。
 *
 * 常见错误：
 *   - 在页面里再包一层 try/catch 并以为能拿到错误（这里不 throw）；
 *   - 把 loading 当普通布尔值写 loading = true（它是 ref，要 .value）；
 *   - 自己另起 AbortController，和 stop() 的取消逻辑打架。
 *
 * 参考版：starters/vue3-project/src/stages/02-workbench/useRequestRunner.js
 */
