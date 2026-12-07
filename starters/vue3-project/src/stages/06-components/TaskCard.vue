<template>
  <article class="task-card" :class="{ 'is-done': task.done }">
    <button
      class="check-button"
      type="button"
      :aria-label="task.done ? '标记为未完成' : '标记为完成'"
      @click="emit('toggle', task.id)"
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
      @click="emit('remove', task.id)"
    >
      删除
    </button>
  </article>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  task: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['toggle', 'remove'])

const priorityLabel = computed(() => {
  return {
    high: '高优先',
    medium: '中优先',
    low: '低优先'
  }[props.task.priority] || '普通'
})
</script>
