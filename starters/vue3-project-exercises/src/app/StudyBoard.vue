<template>
  <section class="board-intro">
    <div>
      <p class="eyebrow">SCENARIO 01 / 今日推进</p>
      <h2>今天，只推进一小步。</h2>
      <p>
        这是一个可以运行的 Vue 3 练习项目。列表、表单、统计、主题和通知都能用；
        你的任务不是从零写页面，而是按 <code>src/stages</code> 的 8 个文件夹逐段改造。
      </p>
    </div>

    <SearchBar ref="searchBar" v-model="keyword" />
  </section>

  <section class="stats" aria-label="学习统计">
    <StatCard label="全部任务" :value="stats.total" hint="当前计划中的任务总数" />
    <StatCard label="已完成" :value="stats.done" hint="完成一项就前进一步" />
    <StatCard
      label="完成率"
      :value="`${stats.percent}%`"
      hint="由 computed 自动计算"
    />
  </section>

  <div class="board-layout">
    <div class="stack">
      <Panel :count="visibleTasks.length">
        <template #header>
          <div>
            <h3>练习清单</h3>
            <span class="side-note">{{ stats.open }} 项待完成</span>
          </div>
          <span class="tag">{{ visibleTasks.length }} 项显示中</span>
        </template>

        <template #default="{ count }">
          <div class="filter-row" aria-label="筛选任务">
            <button
              v-for="item in filters"
              :key="item.value"
              class="filter-button"
              :class="{ 'is-active': filter === item.value }"
              type="button"
              @click="setFilter(item.value)"
            >
              {{ item.label }}
            </button>
          </div>

          <div v-if="count === 0" class="empty-state">
            没有符合条件的任务。换一个筛选条件，或添加一项新练习。
          </div>

          <div v-else class="task-list">
            <TaskCard
              v-for="task in visibleTasks"
              :key="task.id"
              :task="task"
              @toggle="toggleTask"
              @remove="removeTask"
            />
          </div>
        </template>

        <template #footer>
          <div class="composer-actions">
            <button class="button-link" type="button" @click="clearDone">
              清理已完成
            </button>
            <button class="button-link" type="button" @click="logRefs($refs)">
              打印 $refs
            </button>
          </div>
        </template>
      </Panel>

      <Panel :count="0">
        <template #header>
          <h3>这一轮练什么</h3>
          <span class="side-note">按阶段看 README</span>
        </template>

        <ol class="side-note">
          <li>阶段 1–2：外壳、主题、任务状态。</li>
          <li>阶段 3–4：派生状态、生命周期与清理。</li>
          <li>阶段 5–7：ref、组件契约、插槽。</li>
          <li>阶段 8：mitt、v-model、$attrs、$parent 与跨层通信。</li>
        </ol>

        <template #footer>
          每个阶段目录都有一份独立的任务清单。
        </template>
      </Panel>
    </div>

    <aside class="stack">
      <TaskComposer ref="composer" @create="createTask" />

      <Panel :count="0">
        <template #header>
          <h3>操作提示</h3>
        </template>
        <p class="side-note">
          点击 TaskComposer 里的「用 $parent 聚焦搜索」，会直接从子组件调用父组件暴露的方法。
          这是演示，不是推荐的常规通信方式。
        </p>
        <template #footer>
          <button class="button-link" type="button" @click="resetComposer">
            通过模板 ref 清空表单
          </button>
        </template>
      </Panel>
    </aside>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useTasks } from '../stages/02-state/useTasks'
import { useTaskView } from '../stages/03-derived/useTaskView'
import SearchBar from '../stages/05-refs/SearchBar.vue'
import StatCard from '../stages/06-components/StatCard.vue'
import TaskCard from '../stages/06-components/TaskCard.vue'
import Panel from '../stages/07-reuse/Panel.vue'
import TaskComposer from '../stages/08-communication/TaskComposer.vue'
import { useToast } from '../stages/08-communication/useToast'

/**
 * 综合工作流：把各阶段接成一条完整的数据链
 *
 * 你要完成：
 * 1. createTask：调用 addTask，再用 toast 发一条“已加入”通知。
 * 2. focusSearch：通过 SearchBar 的组件 ref 调用 focus。
 * 3. resetComposer：通过 TaskComposer 的组件 ref 调用 reset，并 toast。
 * 4. logRefs：打印 $refs，并 toast 提示。
 * 5. 理解数据方向：
 *    useTasks → useTaskView → 模板；
 *    子组件 emit → 这里调用 useTasks 的方法。
 *
 * 验收：新增/切换/删除任务、搜索、筛选、清空、主题和通知全部连通。
 */
const {
  tasks,
  filter,
  keyword,
  setFilter,
  addTask,
  toggleTask,
  removeTask,
  clearDone
} = useTasks()

const { visibleTasks, stats } = useTaskView(tasks, filter, keyword)
const { toast } = useToast()

const searchBar = ref(null)
const composer = ref(null)

const filters = [
  { value: 'all', label: '全部' },
  { value: 'open', label: '未完成' },
  { value: 'done', label: '已完成' }
]

function createTask(payload) {
  // TODO：addTask(payload)，再发通知。
}

function focusSearch() {
  // TODO：调用 searchBar.value?.focus()。
}

function resetComposer() {
  // TODO：调用 composer.value?.reset()，再发通知。
}

function logRefs(refs) {
  // TODO：打印 $refs，再发通知。
}

defineExpose({
  focusSearch
})
</script>
