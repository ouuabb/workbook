import { ref } from 'vue'

// TODO：实现 useCounter(initial = 0)，返回 { count, increment, reset, double }
export function useCounter(initial = 0) {
  const count = ref(initial)
  function increment() {
    // TODO：让 count 加一
  }
  function reset() {
    // TODO：让 count 回到 initial
  }
  // TODO：用 computed 派生 double，并一起返回
  return { count, increment, reset }
}
