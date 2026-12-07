import { computed, onMounted, onUnmounted, ref } from 'vue'

// 把计时器封装成 composable：
// 1. 状态和定时器放在一起；
// 2. 组件卸载时自动清理；
// 3. 组件只关心格式化后的时间。
export function useClock() {
  const now = ref(new Date())
  let timer = null

  const formatter = new Intl.DateTimeFormat('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  })

  const time = computed(() => formatter.format(now.value))

  onMounted(() => {
    timer = window.setInterval(() => {
      now.value = new Date()
    }, 1000)
  })

  onUnmounted(() => {
    if (timer !== null) {
      window.clearInterval(timer)
    }
  })

  return {
    now,
    time
  }
}
