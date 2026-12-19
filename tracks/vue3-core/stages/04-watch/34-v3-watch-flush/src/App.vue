<script>
import { ref, watch } from 'vue'

export default {
  name: 'V3WatchFlush',
  setup() {
    const items = ref([1, 2])
    const listEl = ref(null)
    const tip = ref('')

    // TODO: 用 flush: 'post' 监听 items，读取 listEl.value.scrollHeight 并更新 tip。
    // items 是 ref 数组，addRow 通过 push 原地新增；需用 getter（如 () => items.value.length）或 deep: true 监听，
    // 直接浅监听 items 不会因 push 触发回调。读取 listEl.value 前先判空，格式为「渲染后高度 N px」。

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
