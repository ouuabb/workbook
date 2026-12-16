<script>
import { ref, watch } from 'vue'

export default {
  name: 'V3WatchBasics',
  setup() {
    const keyword = ref('')
    const hint = ref('还没开始输入')

    // TODO: 用 watch 监听 keyword，在回调里更新 hint。
    // 格式：从「旧值」改为「新值」，空字符串显示为「空」。

    return { keyword, hint }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.1.1 · watch 是什么</p>
      <h1>监听关键字</h1>
      <input v-model="keyword" placeholder="输入关键字" />
      <p class="hint">{{ hint }}</p>
      <p class="meta">默认惰性：建立 watcher 时不会执行回调。</p>
    </div>
  </div>
</template>
