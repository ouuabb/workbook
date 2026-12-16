<script setup>
import { storeToRefs } from 'pinia'
import { useHistoryStore } from './stores/history'

const store = useHistoryStore()

// TODO（PINIA-4.3）：用 storeToRefs(store) 取出 entries、filters、filtered
// 当前直接解构：数组被替换、getter 重新计算后，页面不会跟着更新
const { entries, filters, filtered } = store
</script>

<template>
  <main>
    <p>PINIA-4.3 · storeToRefs 与响应式边界</p>
    <h1>用 storeToRefs 跨越响应式边界</h1>
    <p>全部请求：{{ entries.length }} 条，过滤后：{{ filtered.length }} 条</p>
    <input v-model="filters.keyword" placeholder="按 URL 关键字过滤" />
    <p>过滤后的 URL：</p>
    <ul>
      <li v-for="entry in filtered" :key="entry.id">{{ entry.url }}</li>
    </ul>
    <button @click="store.addEntry()">新增请求</button>
    <button @click="store.clear()">清空</button>
    <button @click="store.resetFilters()">清空过滤词</button>
  </main>
</template>
