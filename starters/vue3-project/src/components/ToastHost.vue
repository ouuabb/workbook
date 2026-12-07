<script setup>
/**
 * 全局提示。
 *
 * 订阅 mitt 的 toast 事件。
 * 组件卸载时取消订阅，避免旧的计时器继续改已销毁组件。
 */
import { onMounted, onUnmounted, ref } from 'vue'
import { emitter } from '../utils/emitter.js'

const messages = ref([])
let nextId = 1

function onToast(text) {
  const id = nextId++
  messages.value.push({ id, text })

  window.setTimeout(() => {
    messages.value = messages.value.filter((item) => item.id !== id)
  }, 2400)
}

onMounted(() => {
  emitter.on('toast', onToast)
})

onUnmounted(() => {
  emitter.off('toast', onToast)
})
</script>

<template>
  <div class="toasts" aria-live="polite">
    <p v-for="item in messages" :key="item.id" class="toast">
      {{ item.text }}
    </p>
  </div>
</template>
