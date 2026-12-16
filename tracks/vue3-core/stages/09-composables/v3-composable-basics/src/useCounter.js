import { computed, ref } from 'vue'

// TODO：完成 useCounter
// 1. 用 ref 创建 count，初始值为 0
// 2. 用 computed 创建 double，等于 count * 2
// 3. 实现 inc()，让 count 增加 step（默认 1）
// 4. 返回 { count, double, inc }
export function useCounter(step = 1) {
  // 把下面的占位实现替换成真正的组合式函数
  const count = ref('待实现')
  const double = computed(() => '待实现')
  function inc() {}
  return { count, double, inc }
}
