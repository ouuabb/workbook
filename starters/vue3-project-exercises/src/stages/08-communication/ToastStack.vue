<template>
  <div class="toast-stack" aria-live="polite">
    <div v-for="item in toasts" :key="item.id" class="toast">
      {{ item.message }}
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import emitter from '../../shared/utils/emitter'

/**
 * 阶段 4 + 8 / 工作流：订阅事件、显示通知、卸载时清理
 *
 * 你要完成：
 * 1. 写 handleToast(payload)：生成 id，push 到 toasts，2.6 秒后移除。
 * 2. onMounted 订阅 emitter.on('toast', handleToast)。
 * 3. onUnmounted 取消订阅，并清掉所有 setTimeout。
 *
 * 验收：新增/清空任务时出现通知，2.6 秒后自动消失；
 * 反复卸载组件不会留下计时器。
 */
const toasts = ref([])

// TODO：保存所有计时器，组件卸载时清理。
</script>
