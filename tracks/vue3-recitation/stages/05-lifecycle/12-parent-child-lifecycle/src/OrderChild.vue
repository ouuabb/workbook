<script setup>
import {
  onBeforeMount,
  onBeforeUnmount,
  onBeforeUpdate,
  onMounted,
  onUnmounted,
  onUpdated,
  ref,
} from 'vue'

const props = defineProps({
  count: { type: Number, required: true },
})
const emit = defineEmits(['log'])

const mountedAt = ref('待实现')

// TODO 1：注册 onBeforeMount 和 onMounted，分别 emit('log', '子 beforeMount') 和 emit('log', '子 mounted')
// 在 onMounted 中把 mountedAt 设为“子组件已挂载（DOM 可读）”
// TODO 2：注册 onBeforeUpdate 和 onUpdated，分别 emit('log', '子 beforeUpdate') 和 emit('log', '子 updated')
// TODO 3：注册 onBeforeUnmount 和 onUnmounted，分别 emit('log', '子 beforeUnmount') 和 emit('log', '子 unmounted')
</script>

<template>
  <div class="counter">
    <p class="value">子组件收到的 count：<strong>{{ props.count }}</strong></p>
    <p class="value">挂载状态：<strong>{{ mountedAt }}</strong></p>
  </div>
</template>
