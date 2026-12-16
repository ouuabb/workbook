<script setup>
// TODO：用 defineOptions({ name: 'WrapButton', inheritAttrs: false }) 关闭自动透传
</script>

<template>
  <div class="box">
    <!-- TODO：把 v-bind="$attrs" 绑定到内部 button -->
    <button class="btn">点我</button>
  </div>
</template>
