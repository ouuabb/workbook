<script setup>
import { watch } from 'vue'
import { storeToRefs } from 'pinia'
import { useSettingsStore } from './stores/settings'
import { useHistoryStore } from './stores/history'

const settings = useSettingsStore()
const history = useHistoryStore()
const { historyLimit } = storeToRefs(settings)
const { entries } = storeToRefs(history)

// 组件同时使用两个 store：上限变化时通知 history 裁剪
watch(historyLimit, (limit) => {
  history.trim(limit)
})

function add() {
  history.addEntry(`请求 ${Date.now() % 10000}`)
}
</script>

<template>
  <main>
    <p>PINIA-6.3 · 跨 store、循环依赖与状态流</p>
    <h1>history 按 settings 的调用上限裁剪</h1>
    <p>上限：{{ historyLimit }} 条，当前：{{ entries.length }} 条</p>
    <ul>
      <li v-for="entry in entries" :key="entry.id">{{ entry.label }}</li>
    </ul>
    <button @click="add">添加记录</button>
    <button @click="settings.setHistoryLimit(2)">上限设为 2</button>
    <button @click="settings.setHistoryLimit(3)">恢复默认上限 3</button>
  </main>
</template>
