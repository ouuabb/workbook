import { computed, watch, watchEffect } from 'vue'

const STORAGE_KEY = 'vue3-study-board-tasks'

// 阶段 3：只处理“从状态派生出来的东西”和“状态变化的副作用”。
// 入参都是 ref，因此这里可以继续使用 .value，也能被模板自动解包。
export function useTaskView(tasks, filter, keyword) {
  const visibleTasks = computed(() => {
    const word = keyword.value.trim().toLowerCase()

    return tasks.value.filter((task) => {
      const matchesFilter =
        filter.value === 'all' ||
        (filter.value === 'open' && !task.done) ||
        (filter.value === 'done' && task.done)

      const matchesKeyword =
        !word ||
        task.title.toLowerCase().includes(word) ||
        task.category.toLowerCase().includes(word)

      return matchesFilter && matchesKeyword
    })
  })

  const stats = computed(() => {
    const total = tasks.value.length
    const done = tasks.value.filter((task) => task.done).length
    const open = total - done

    return {
      total,
      done,
      open,
      percent: total === 0 ? 0 : Math.round((done / total) * 100)
    }
  })

  // 任务变化时同步本地存储；deep 才能监听到对象内部字段的变化。
  watch(
    tasks,
    (value) => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
    },
    { deep: true }
  )

  // watchEffect 自动收集依赖：完成率变化时更新页面标题。
  watchEffect(() => {
    document.title = `学习工作台 · ${stats.value.percent}% 完成`
  })

  return {
    visibleTasks,
    stats
  }
}
