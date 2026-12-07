<script setup>
/**
 * TODO 阶段 04：补计时器与生命周期清理。
 *
 * 需要：
 * - onMounted 启动 interval。
 * - onUnmounted 清理。
 * - 每秒更新 now。
 */
import { ref } from 'vue'

const now = ref(new Date())
</script>

<template>
  <span class="clock">{{ now.toLocaleTimeString('zh-CN') }}</span>
</template>
