import { reactive, toRefs } from 'vue'
import { seedTasks } from '../../shared/data/seed'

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

// 阶段 2 只负责“数据是什么、怎么改”。
// 派生状态和副作用放在阶段 3 的 useTaskView 中，避免一个文件同时讲太多概念。
export function useTasks() {
  const state = reactive({
    tasks: createTasks(),
    filter: 'all',
    keyword: ''
  })

  const { tasks, filter, keyword } = toRefs(state)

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
    setFilter,
    setKeyword,
    addTask,
    toggleTask,
    removeTask,
    clearDone
  }
}
