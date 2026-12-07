import { computed, onMounted, onUnmounted, ref } from 'vue'

/**
 * 阶段 4 / 工作流：组件挂载、计时、卸载清理
 *
 * 你要完成：
 * 1. 用 Intl.DateTimeFormat('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' })
 *    把 now 格式化成 time。
 * 2. 在 onMounted 里启动 1 秒一次的 setInterval。
 * 3. 在 onUnmounted 里 clearInterval，避免组件卸载后定时器还在跑。
 *
 * 验收：页头时间每秒变化；反复切换页面时控制台没有计时器泄漏警告。
 */
export function useClock() {
  const now = ref(new Date())
  let timer = null

  // TODO：定义 formatter，并让 time 返回格式化后的时间。
  const time = computed(() => '--:--:--')

  // TODO：onMounted 启动定时器；每秒把 now 更新为 new Date()。

  // TODO：onUnmounted 清理 timer。

  return {
    now,
    time
  }
}
