<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { emitter } from '../utils/emitter'

const items = ref([])
const timers = new Map()

function push(payload) {
  const id = `${Date.now()}-${Math.random()}`
  items.value.push({ id, ...payload })
  timers.set(
    id,
    setTimeout(() => remove(id), 2600),
  )
}

function remove(id) {
  items.value = items.value.filter((item) => item.id !== id)
  const timer = timers.get(id)
  if (timer) clearTimeout(timer)
  timers.delete(id)
}

// 订阅 mitt；卸载时把监听和定时器一起清掉。
onMounted(() => emitter.on('toast', push))
onUnmounted(() => {
  emitter.off('toast', push)
  timers.forEach((timer) => clearTimeout(timer))
  timers.clear()
})
</script>

<template>
  <div class="toast-host" aria-live="polite">
    <div v-for="item in items" :key="item.id" class="toast" :class="item.type">
      {{ item.message }}
    </div>
  </div>
</template>
