import { computed, reactive, toRefs } from 'vue'

export function useCounter(initial = 0) {
  // TODO 1：用 reactive 以 initial 初始化 count，computed 计算 double，实现 increment/reset；
  // 返回状态时保证调用方解构后仍然响应式（提示：toRefs）
  const state = reactive({ count: 0 })
  const double = computed(() => 0)

  function increment() {}

  function reset() {}

  return { count: state.count, double, increment, reset }
}
