<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { bus } from '../bus.js'

const received = ref(0)

function onSaved() {
  received.value += 1
}

onMounted(() => {
  // TODO：bus.on('item:saved', onSaved)
})

onUnmounted(() => {
  // TODO：bus.off('item:saved', onSaved)
})
</script>

<template>
  <div class="box">
    <p class="small">ListenerPanel（接收方，已挂载）</p>
    <p class="value">收到次数：<strong>{{ received }}</strong></p>
  </div>
</template>
