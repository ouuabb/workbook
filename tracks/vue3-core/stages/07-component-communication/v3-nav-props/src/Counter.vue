<script setup>
// TODO：用 defineProps 声明 count，用 defineEmits 声明 increment
// TODO：点击按钮时 emit('increment')
</script>

<template>
  <div class="panel">
    <p>子组件：{{ count ?? '待实现' }}</p>
    <button type="button">加一</button>
  </div>
</template>
