import { ref } from 'vue'

// 状态建在模块顶层：所有调用 useSharedCounter 的组件共享同一份 count
const count = ref(0)

export function useSharedCounter() {
  function increment() {
    count.value += 1
  }

  function reset() {
    count.value = 0
  }

  return { count, increment, reset }
}
