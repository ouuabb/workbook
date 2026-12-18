import { ref } from 'vue'

// TODO：实现 useCounter(initial = 0)，返回 { count, increment, reset, double }
export function useCounter(initial = 0) {
  const count = ref(initial)
  const double = ref(initial * 2)
  function increment() {}
  function reset() {}
  return { count, double, increment, reset }
}
