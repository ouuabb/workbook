<script>
import { ref, watchEffect } from 'vue'

export default {
  name: 'V3WatchEffectBasics',
  setup() {
    const keyword = ref('')
    const hits = ref(0)
    const status = ref('空闲')

    // TODO: 用 watchEffect 读取 keyword 与 hits，并写入 status。

    return { keyword, hits, status }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.2.1 · watchEffect 是什么</p>
      <h1>自动收集依赖</h1>
      <input v-model="keyword" placeholder="关键字" />
      <button @click="hits += 1">+1</button>
      <p class="hint">{{ status }}</p>
    </div>
  </div>
</template>
