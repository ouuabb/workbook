<script>
import { ref, watch, watchEffect } from 'vue'

export default {
  name: 'V3WatchEffectVsWatch',
  setup() {
    const url = ref('')
    const preview = ref('还没有地址')
    const log = ref('')

    // TODO: 1) watchEffect 更新 preview；2) watch(url, ...) 更新 log。

    return { url, preview, log }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.2.2 · watchEffect 与 watch 的区别</p>
      <h1>预览与变化日志</h1>
      <input v-model="url" placeholder="URL" />
      <p class="hint">preview：{{ preview || '还没有地址' }}</p>
      <p class="value">log：{{ log || '（空）' }}</p>
    </div>
  </div>
</template>
