<script setup>
import {
  onActivated,
  onBeforeMount,
  onBeforeUnmount,
  onBeforeUpdate,
  onDeactivated,
  onMounted,
  onUnmounted,
  onUpdated,
  ref,
} from 'vue'

const props = defineProps({
  text: { type: String, required: true },
})
const emit = defineEmits(['log'])

const mountEl = ref(null)
const mountedTag = ref('待实现')

// TODO 1：注册 onBeforeMount 和 onMounted，分别 emit('log', '子 beforeMount') 和 emit('log', '子 mounted')
// TODO 2：在 onMounted 中读取 mountEl.value.tagName，写入 mountedTag
// TODO 3：注册 onBeforeUpdate 和 onUpdated，分别 emit('log', '子 beforeUpdate') 和 emit('log', '子 updated')
// TODO 4：注册 onBeforeUnmount 和 onUnmounted，分别 emit('log', '子 beforeUnmount') 和 emit('log', '子 unmounted')
// TODO 5：注册 onActivated 和 onDeactivated，分别 emit('log', '子 activated') 和 emit('log', '子 deactivated')
</script>

<template>
  <div ref="mountEl" class="counter">
    <p class="value">子组件 props.text：<strong>{{ props.text }}</strong></p>
    <p class="value">onMounted 读到的节点：<strong>{{ mountedTag }}</strong></p>
  </div>
</template>
