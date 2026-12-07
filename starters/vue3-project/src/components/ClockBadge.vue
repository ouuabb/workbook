<script setup>
/**
 * 生命周期与定时器。
 *
 * onMounted 后启动 interval。
 * onUnmounted 清理 interval，避免内存泄漏。
 */
import { onMounted, onUnmounted, ref } from 'vue'

const now = ref(new Date())
let timer = null

onMounted(() => {
  timer = window.setInterval(() => {
    now.value = new Date()
  }, 1000)
})

onUnmounted(() => {
  window.clearInterval(timer)
})
</script>

<template>
  <span class="clock">{{ now.toLocaleTimeString('zh-CN') }}</span>
</template>
