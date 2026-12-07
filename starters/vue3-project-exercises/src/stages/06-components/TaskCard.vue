<template>
  <article class="task-card" :class="{ 'is-done': task.done }">
    <button
      class="check-button"
      type="button"
      :aria-label="task.done ? '标记为未完成' : '标记为完成'"
      @click="toggleTask"
    >
      {{ task.done ? '✓' : '' }}
    </button>

    <div>
      <p class="task-title">{{ task.title }}</p>
      <div class="task-meta">
        <span class="tag">{{ task.category }}</span>
        <span class="tag" :class="{ 'is-high': task.priority === 'high' }">
          {{ priorityLabel }}
        </span>
        <span>{{ new Date(task.createdAt).toLocaleDateString('zh-CN') }}</span>
      </div>
    </div>

    <button
      class="icon-button"
      type="button"
      aria-label="删除任务"
      @click="removeTask"
    >
      删除
    </button>
  </article>
</template>

<script setup>
import { computed } from 'vue'

/**
 * 阶段 6 / 工作流：父组件 → 子组件 → 父组件
 *
 * 你要完成：
 * 1. 声明 emits：toggle、remove。
 * 2. 在按钮处理函数里带上 task.id 发出事件。
 * 3. 用 props.task.priority 计算 priorityLabel。
 *
 * 验收：勾选按钮调用父组件切换完成状态；删除按钮调用父组件移除任务。
 * 现在的按钮只会调用空函数，不会改变数据。
 */
const props = defineProps({
  task: {
    type: Object,
    required: true
  }
})

// TODO：声明 emits。
const emit = defineEmits([])

// TODO：根据 props.task.priority 返回中文标签。
const priorityLabel = computed(() => '优先级')

function toggleTask() {
  // TODO：emit('toggle', props.task.id)
}

function removeTask() {
  // TODO：emit('remove', props.task.id)
}
</script>
