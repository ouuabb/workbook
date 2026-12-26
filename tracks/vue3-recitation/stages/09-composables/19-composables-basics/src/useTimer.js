import { onUnmounted, ref } from 'vue'

export function useTimer() {
  const seconds = ref(0)
  const running = ref(false)
  let timer = null

  // TODO 2：实现 start、stop：start 先清理旧定时器再启动并更新 running，
  // stop 幂等地清理定时器并更新 running；在函数内用 onUnmounted(stop) 注册卸载清理
  function start() {}

  function stop() {}

  return { seconds, running, start, stop }
}
