import { onUnmounted, ref } from 'vue'

export function useTicker(step = 1000) {
  const ticks = ref(0)
  const timer = setInterval(() => {
    ticks.value += 1
  }, step)

  onUnmounted(() => {
    clearInterval(timer)
    console.info('[useTicker] 已清理定时器')
  })

  return { ticks }
}
