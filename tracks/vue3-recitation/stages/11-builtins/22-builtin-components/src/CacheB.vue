<script setup>
import { ref } from 'vue'

defineOptions({ name: 'CacheB' })
const emit = defineEmits(['log'])
const count = ref(0)

// TODO 4：从 vue 导入生命周期钩子（onActivated/onDeactivated/onUnmounted），
// 注册它们并分别通过 emit('log', ...) 输出 'CacheB activated'、'CacheB deactivated'、'CacheB unmounted'
</script>

<template>
  <div class="counter">
    <p class="value">CacheB count：<strong>{{ count }}</strong></p>
    <button type="button" @click="count += 1">CacheB +1</button>
  </div>
</template>
