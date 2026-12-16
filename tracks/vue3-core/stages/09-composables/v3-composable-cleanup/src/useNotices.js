import { onUnmounted, ref } from 'vue'

// TODO：让每条提示在 3 秒后自动消失，并由 composable 自己负责清理
// 1. 用 Map 记录 id -> timer
// 2. push(text)：生成 id 加入 items，并用 setTimeout(() => dismiss(id), 3000) 登记 timer
// 3. dismiss(id)：先 clearTimeout 并从 timers 删除，再从 items 移除
// 4. clear()：遍历清除所有 timer，再清空 timers 与 items
// 5. 在 onUnmounted 中调用 clear，组件卸载时统一清理
export function useNotices() {
  const items = ref([])
  let seq = 0

  function push(text) {
    // 占位实现：只入队，不会自动消失，也没有登记 timer
    items.value.push({ id: ++seq, text })
  }

  function dismiss(id) {
    items.value = items.value.filter((item) => item.id !== id)
  }

  function clear() {
    items.value = []
  }

  onUnmounted(clear)

  return { items, push, dismiss, clear }
}
