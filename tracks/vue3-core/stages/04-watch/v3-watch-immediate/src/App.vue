<script>
import { reactive, ref, watch } from 'vue'

export default {
  name: 'V3WatchImmediate',
  setup() {
    const source = ref({ name: '旧名字' })
    const draft = reactive({ name: '' })
    const runs = ref(0)

    // TODO: watch source，立即执行一次并随源变化同步 draft.name，
    // 每次执行让 runs 加 1。

    function switchSource() {
      source.value = { name: '另一个集合' }
    }

    return { source, draft, runs, switchSource }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.1.4 · watch 的 immediate</p>
      <h1>草稿同步</h1>
      <input v-model="draft.name" />
      <button @click="switchSource">切换数据源</button>
      <p class="hint">draft.name：{{ draft.name }}</p>
      <p class="meta">synchronous 执行次数：{{ runs }}</p>
    </div>
  </div>
</template>
