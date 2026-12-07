<template>
  <div class="toast-stack" aria-live="polite">
    <div v-for="item in toasts" :key="item.id" class="toast">
      {{ item.message }}
    </div>
  </div>
</template>

<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import emitter from '../../shared/utils/emitter'

const toasts = ref([])
const timers = new Set()

function removeToast(id) {
  toasts.value = toasts.value.filter((item) => item.id !== id)
}

function handleToast(payload) {
  const id = `${Date.now()}-${Math.random()}`
  toasts.value.push({ id, ...payload })

  const timer = window.setTimeout(() => {
    removeToast(id)
    timers.delete(timer)
  }, 2600)

  timers.add(timer)
}

onMounted(() => {
  emitter.on('toast', handleToast)
})

onUnmounted(() => {
  emitter.off('toast', handleToast)

  for (const timer of timers) {
    window.clearTimeout(timer)
  }

  timers.clear()
})
</script>
