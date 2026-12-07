import { computed, watch, watchEffect } from 'vue'

const STORAGE_KEY = 'vue3-study-board-exercises'

/**
 * 阶段 3 / 工作流：从“原始任务”派生界面需要的视图
 *
 * 你要完成：
 * 1. visibleTasks：同时处理 all/open/done 筛选和标题/分类搜索。
 * 2. stats：total、done、open、percent（0–100 的整数）。
 * 3. watch(tasks, ..., { deep: true })：
 *    每次任务变化后写入 localStorage。
 * 4. watchEffect：把完成率写进 document.title。
 *
 * 验收：切换筛选、输入关键字、勾选任务后，列表/统计/标题同步变化。
 * 注意：不要在 computed 里写 localStorage，副作用交给 watch。
 */
export function useTaskView(tasks, filter, keyword) {
  const visibleTasks = computed(() => {
    // TODO：按 filter 和 keyword 过滤。
    return tasks.value
  })

  const stats = computed(() => {
    // TODO：计算 total / done / open / percent。
    return {
      total: tasks.value.length,
      done: 0,
      open: tasks.value.length,
      percent: 0
    }
  })

  // TODO：用 watch 深度监听 tasks，把结果写进 STORAGE_KEY。

  // TODO：用 watchEffect 更新 document.title。

  return {
    visibleTasks,
    stats
  }
}
