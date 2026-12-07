<template>
  <section class="board-intro">
    <div>
      <p class="eyebrow">SCENARIO 01 / 今日推进</p>
      <h2>今天，只推进一小步。</h2>
      <p>
        这是一个可以运行的 Vue 3 练习项目。列表、表单、统计、主题和通知都能用；
        你的任务不是从零写页面，而是按阶段把每个知识点落到真实交互里。
      </p>
    </div>

    <div class="board-toolbar">
      <input
        ref="searchInput"
        v-model="keyword"
        class="search-input"
        type="search"
        placeholder="搜索标题或分类"
        aria-label="搜索任务"
      />
      <button class="button button-ghost" type="button" @click="focusSearch">
        聚焦搜索
      </button>
    </div>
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
          <li>先让任务、筛选和统计跑起来。</li>
          <li>再观察生命周期、模板 ref 与自定义事件。</li>
          <li>最后把 mitt、v-model、provide/inject 和插槽连起来。</li>
        </ol>

        <template #footer>
          每个 TODO 都能在页面里找到对应效果。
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
import { useTasks } from '../composables/useTasks'
import { useToast } from '../composables/useToast'
import Panel from './Panel.vue'
import StatCard from './StatCard.vue'
import TaskCard from './TaskCard.vue'
import TaskComposer from './TaskComposer.vue'

const {
  filter,
  keyword,
  visibleTasks,
  stats,
  setFilter,
  addTask,
  toggleTask,
  removeTask,
  clearDone
} = useTasks()

const { toast } = useToast()

const searchInput = ref(null)
const composer = ref(null)

const filters = [
  { value: 'all', label: '全部' },
  { value: 'open', label: '未完成' },
  { value: 'done', label: '已完成' }
]

function createTask(payload) {
  addTask(payload)
  toast(`已加入：${payload.title}`)
}

function focusSearch() {
  searchInput.value?.focus()
}

function resetComposer() {
  composer.value?.reset()
  toast('表单已清空')
}

function logRefs(refs) {
  console.log('$refs', refs)
  toast('已把 $refs 打印到控制台')
}

// TaskComposer 通过 $parent 调用这个方法。
defineExpose({
  focusSearch
})
</script>
