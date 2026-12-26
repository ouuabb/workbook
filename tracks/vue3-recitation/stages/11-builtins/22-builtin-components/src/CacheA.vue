<script setup>
import { ref } from 'vue'

defineOptions({ name: 'CacheA' })
const emit = defineEmits(['log'])
const count = ref(0)

// TODO 4：从 vue 导入生命周期钩子（onActivated/onDeactivated/onUnmounted），
// 注册它们并分别通过 emit('log', ...) 输出 'CacheA activated'、'CacheA deactivated'、'CacheA unmounted'
</script>

<template>
  <div class="counter">
    <p class="value">CacheA count：<strong>{{ count }}</strong></p>
    <button type="button" @click="count += 1">CacheA +1</button>
  </div>
</template>
