<script setup>
// TODO：用 defineProps 声明 label（String，默认 '待实现'）
// 和 itemCount（Number，默认 0）
const props = defineProps({})
</script>

<template>
  <div class="box">
    <h2>{{ props.label ?? 'label 还没有声明' }}</h2>
    <p class="small">itemCount：{{ props.itemCount ?? 'itemCount 还没有声明' }}</p>
  </div>
</template>
