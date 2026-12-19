<script setup>
import { onMounted, onUpdated, onUnmounted } from 'vue'

defineProps({
  label: { type: String, required: true },
})
const emit = defineEmits(['log', 'update:label'])

// TODO：注册 onMounted、onUpdated、onUnmounted，通过 emit('log', ...) 写入日志
// TODO：实现 updateLabel()，在 A 与 B 之间切换并 emit('update:label', next)
function updateLabel() {}
</script>

<template>
  <div class="panel">
    <p>子组件：{{ label }}</p>
    <button type="button" @click="updateLabel">更新 label</button>
  </div>
</template>
