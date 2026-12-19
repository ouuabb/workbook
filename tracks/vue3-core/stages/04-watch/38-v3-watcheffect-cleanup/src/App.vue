<script>
import { ref, watchEffect } from 'vue'

export default {
  name: 'V3WatchEffectCleanup',
  setup() {
    const keyword = ref('')
    const result = ref('')

    // TODO: 用 watchEffect((onCleanup) => ...) 实现 300ms 防抖，
    // 在同步段注册清除定时器的清理函数。

    return { keyword, result }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.2.3 · watchEffect 的清理函数</p>
      <h1>输入防抖</h1>
      <input v-model="keyword" placeholder="输入关键字" />
      <p class="hint">{{ result || '等待输入...' }}</p>
    </div>
  </div>
</template>
