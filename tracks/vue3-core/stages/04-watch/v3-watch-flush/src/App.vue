<script>
import { ref, watch } from 'vue'

export default {
  name: 'V3WatchFlush',
  setup() {
    const items = ref([1, 2])
    const listEl = ref(null)
    const tip = ref('')

    // TODO: 用 flush: 'post' 监听 items，读取 listEl.value.scrollHeight 并更新 tip。

    function addRow() {
      items.value.push(items.value.length + 1)
    }

    return { items, listEl, tip, addRow }
  },
}
</script>

<template>
  <div class="page">
    <div class="panel">
      <p class="eyebrow">VUE3-4.1.7 · watch 的 flush 时机</p>
      <h1>渲染后读高度</h1>
      <button @click="addRow">加一行</button>
      <ul ref="listEl" class="list">
        <li v-for="item in items" :key="item">{{ item }}</li>
      </ul>
      <p class="hint">{{ tip || '点击加一行后读取高度' }}</p>
    </div>
  </div>
</template>
