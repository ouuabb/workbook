<script setup>
// TODO 1：用 defineProps 声明 label 为 String
const props = defineProps({})
</script>

<template>
  <span class="badge">
    <!-- TODO 1b：在这里渲染 label -->
    <slot />
  </span>
</template>

<style scoped>
/* TODO 2：写 .badge 样式（文字颜色 #1d4ed8、背景 #eff6ff，不要加边框），
   并用 :slotted(.slot-text) 把插槽文字颜色设为 #b45309 */
</style>
