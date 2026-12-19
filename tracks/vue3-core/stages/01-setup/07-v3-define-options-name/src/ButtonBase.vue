<script setup>
// TODO：用 defineOptions 声明组件名
// defineOptions({ name: 'BaseButton' })
// 注意：defineOptions 是编译器宏，不需要 import
</script>

<template>
  <button type="button">
    <slot />
  </button>
</template>
