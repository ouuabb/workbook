<script setup>
import { ref } from 'vue'

const count = ref(3)
const emit = defineEmits(['reset-done'])

function reset() {
  count.value = 0
  emit('reset-done')
}

// TODO 1：在脚本顶层调用 defineExpose 暴露 reset 方法，父组件才能通过模板 ref 调用
</script>

<template>
  <div class="counter">
    <p class="value">子组件计数：<strong>{{ count }}</strong></p>
  </div>
</template>
