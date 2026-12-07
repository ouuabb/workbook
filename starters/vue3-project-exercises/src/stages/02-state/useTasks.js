import { reactive, toRefs } from 'vue'
import { seedTasks } from '../../shared/data/seed'

const STORAGE_KEY = 'vue3-study-board-exercises'

/**
 * 阶段 2 / 工作流：任务的“数据源”和增删改
 *
 * 这是整个项目的主状态。列表、统计、筛选和表单都依赖这里。
 *
 * 你要完成：
 * 1. 启动时从 localStorage 读取任务；数据损坏就回到 seedTasks。
 * 2. setFilter / setKeyword：改变筛选条件。
 * 3. addTask：生成 id、createdAt，并插入列表头部。
 * 4. toggleTask / removeTask / clearDone：修改或删除任务。
 * 5. 返回 tasks、filter、keyword 和所有方法，让 StudyBoard 组装。
 *
 * 验收：新增后列表立即出现；勾选状态可切换；删除后消失；刷新后保留。
 * 提示：状态本身用 reactive + toRefs；不要在模板里直接改任务对象。
 */
export function useTasks() {
  const state = reactive({
    tasks: seedTasks.map((task) => ({ ...task })),
    filter: 'all',
    keyword: ''
  })

  const { tasks, filter, keyword } = toRefs(state)

  // TODO：启动时从 STORAGE_KEY 恢复任务。

  function setFilter(nextFilter) {
    // TODO
  }

  function setKeyword(nextKeyword) {
    // TODO
  }

  function addTask({ title, category = '其他', priority = 'medium' }) {
    // TODO：标题为空时不新增；生成 id 和 createdAt。
  }

  function toggleTask(id) {
    // TODO：找到任务并切换 done。
  }

  function removeTask(id) {
    // TODO：过滤掉指定 id。
  }

  function clearDone() {
    // TODO：只保留未完成任务。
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
