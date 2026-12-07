import { onUnmounted, ref } from 'vue'
import { toHeaderObject } from '../utils/format'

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
