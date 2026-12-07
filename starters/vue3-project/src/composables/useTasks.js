import { computed, reactive, toRefs, watch, watchEffect } from 'vue'
import { seedTasks } from '../data/seed'

const STORAGE_KEY = 'vue3-study-board-tasks'

function createTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) {
      return JSON.parse(raw)
    }
  } catch {
    // 本地数据损坏时回到种子数据，不让页面白屏。
  }

  return seedTasks.map((task) => ({ ...task }))
}

export function useTasks() {
  // reactive 适合组织一组互相关联的状态；toRefs 再拆成可解构的 ref。
  // 这样既保留了整体响应式，又不会在解构时丢掉响应性。
  const state = reactive({
    tasks: createTasks(),
    filter: 'all',
    keyword: ''
  })

  const { tasks, filter, keyword } = toRefs(state)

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
  // 这里没有手动列出依赖，适合“同步一个副作用”的场景。
  watchEffect(() => {
    document.title = `学习工作台 · ${stats.value.percent}% 完成`
  })

  function setFilter(nextFilter) {
    filter.value = nextFilter
  }

  function setKeyword(nextKeyword) {
    keyword.value = nextKeyword
  }

  function addTask({ title, category = '其他', priority = 'medium' }) {
    const cleanTitle = title.trim()
    if (!cleanTitle) return

    tasks.value.unshift({
      id: `task-${Date.now()}`,
      title: cleanTitle,
      category,
      priority,
      done: false,
      createdAt: new Date().toISOString()
    })
  }

  function toggleTask(id) {
    const task = tasks.value.find((item) => item.id === id)
    if (task) {
      task.done = !task.done
    }
  }

  function removeTask(id) {
    tasks.value = tasks.value.filter((task) => task.id !== id)
  }

  function clearDone() {
    tasks.value = tasks.value.filter((task) => !task.done)
  }

  return {
    tasks,
    filter,
    keyword,
    visibleTasks,
    stats,
    setFilter,
    setKeyword,
    addTask,
    toggleTask,
    removeTask,
    clearDone
  }
}
