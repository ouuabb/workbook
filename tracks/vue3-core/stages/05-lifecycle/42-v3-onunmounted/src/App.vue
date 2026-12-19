<script>
import { ref } from 'vue'
import Timer from './Timer.vue'

export default {
  name: 'V3OnUnmounted',
  components: { Timer },
  setup() {
    const show = ref(true)

    function toggle() {
      show.value = !show.value
    }

    return { show, toggle }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-5.1.4 · onUnmounted 与清理</p>
      <h1>卸载时清理定时器</h1>
      <button @click="toggle">{{ show ? '卸载计时器' : '显示计时器' }}</button>
      <Timer v-if="show" />
    </div>
  </div>
</template>
