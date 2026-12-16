<script setup>
// TODO：补全这个单文件组件
// 1. 用 defineProps 声明 label（String，必填）与 count（Number，默认 0）
//    注意：defineProps 是编译宏，不要从 vue import
// 2. 用 computed 计算 tone：count > 0 时为 'is-up'，否则为 'is-zero'
// 3. 模板显示「label：count」，并绑定 class tone
// 4. 在文件末尾加 <style scoped>，让 .is-up 为绿色
import { computed } from 'vue'

const props = { label: '待实现', count: 0 }
const tone = computed(() => 'is-zero')
</script>

<template>
  <p class="stat-badge">{{ props.label }}：{{ props.count }}</p>
</template>
