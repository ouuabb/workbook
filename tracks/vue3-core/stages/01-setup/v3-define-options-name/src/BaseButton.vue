<script setup>
// TODO：用 defineOptions 声明组件名和关闭属性自动继承
// defineOptions({ name: 'BaseButton', inheritAttrs: false })
// 注意：defineOptions 是编译器宏，不需要 import
</script>

<template>
  <!-- TODO：把父级属性透传到 button 上：v-bind="$attrs" -->
  <button type="button">
    <slot />
  </button>
</template>
