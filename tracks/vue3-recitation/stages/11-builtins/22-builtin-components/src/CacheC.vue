<script setup>
import { onActivated, onDeactivated, onUnmounted, ref } from 'vue'

defineOptions({ name: 'CacheC' })
const emit = defineEmits(['log'])
const count = ref(0)

onActivated(() => emit('log', 'CacheC activated'))
onDeactivated(() => emit('log', 'CacheC deactivated'))
onUnmounted(() => emit('log', 'CacheC unmounted'))
</script>

<template>
  <div class="counter">
    <p class="value">CacheC count：<strong>{{ count }}</strong></p>
    <button type="button" @click="count += 1">CacheC +1</button>
  </div>
</template>
