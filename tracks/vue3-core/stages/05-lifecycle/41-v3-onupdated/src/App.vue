<script>
import { onUpdated, ref } from 'vue'

export default {
  name: 'V3OnUpdated',
  setup() {
    const items = ref([1])
    const listEl = ref(null)
    const lastHeight = ref(0)
    const runs = ref(0)
    const note = ref('')

    // TODO: onUpdated 里读取 listEl.value 的 scrollHeight，
    // 与 lastHeight 比较，真正变化时才更新 lastHeight 并让 runs 加 1。

    function addRow() {
      items.value.push(items.value.length + 1)
    }

    return { items, listEl, lastHeight, runs, note, addRow }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-5.1.3 · onUpdated</p>
      <h1>更新后的高度守卫</h1>
      <input v-model="note" placeholder="备注（只触发重渲染）" />
      <button @click="addRow">加一行</button>
      <ul ref="listEl" class="list">
        <li v-for="item in items" :key="item">{{ item }}</li>
      </ul>
      <p class="hint">上次高度：{{ lastHeight }} px，写入次数：{{ runs }}</p>
    </div>
  </div>
</template>
