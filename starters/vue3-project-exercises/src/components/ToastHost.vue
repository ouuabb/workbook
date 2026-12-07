<script setup>
/**
 * TODO 阶段 06：用 mitt 接收 toast。
 *
 * 需要：
 * - onMounted 订阅 toast。
 * - onUnmounted 取消订阅。
 * - 消息自动消失。
 */
import { ref } from 'vue'

const messages = ref([])
</script>

<template>
  <div class="toasts" aria-live="polite">
    <p v-for="item in messages" :key="item.id" class="toast">
      {{ item.text }}
    </p>
  </div>
</template>
