<script setup>
defineProps({
  label: { type: String, default: '手动转发' },
})

// TODO：用 defineOptions({ inheritAttrs: false }) 关闭自动透传
</script>

<template>
  <label class="field">
    <span class="small">{{ label }}</span>
    <!-- TODO：在内部 input 上绑定 v-bind="$attrs" -->
    <input />
  </label>
</template>
