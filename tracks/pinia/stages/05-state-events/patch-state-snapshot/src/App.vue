<script setup>
import { ref } from 'vue'
import { useHistoryStore } from './stores/history'

const store = useHistoryStore()
const snapshotText = ref('')
const message = ref('尚未操作')

function add() {
  store.add(`https://example.com/${store.nextId}`)
}

function takeSnapshot() {
  // 快照就是某一刻 state 的普通 JSON 数据
  snapshotText.value = JSON.stringify(JSON.parse(JSON.stringify(store.$state)), null, 2)
  message.value = '已拍快照'
}

function restoreSnapshot() {
  let raw
  try {
    raw = JSON.parse(snapshotText.value)
  } catch {
    message.value = '快照 JSON 无法解析'
    return
  }
  const ok = store.hydrate(raw)
  message.value = ok ? '已恢复快照' : '快照校验失败，当前状态未改变'
}

function makeBadSnapshot() {
  snapshotText.value = JSON.stringify(
    { entries: [{ id: 1, url: 123 }, null], filters: { keyword: '' } },
    null,
    2,
  )
  message.value = '已放入含非法条目的快照（entries 中有非法项）'
}

function makeInvalidSnapshot() {
  snapshotText.value = JSON.stringify({ entries: 'not-an-array' }, null, 2)
  message.value = '已放入结构无效的快照（entries 不是数组）'
}
</script>

<template>
  <main>
    <p>PINIA-5.3 · $patch 与状态快照</p>
    <h1>校验快照并用函数形式 $patch 恢复</h1>
    <p>当前条目：{{ store.entries.length }} 条，过滤词：{{ store.filters.keyword || '（空）' }}</p>
    <ul>
      <li v-for="entry in store.entries" :key="entry.id">{{ entry.id }} · {{ entry.url }}</li>
    </ul>
    <button @click="add">添加请求</button>
    <button @click="takeSnapshot">拍快照</button>
    <button @click="makeBadSnapshot">造坏快照</button>
    <button @click="makeInvalidSnapshot">造无效结构快照</button>
    <button @click="restoreSnapshot">恢复快照</button>
    <p>结果：{{ message }}</p>
    <textarea v-model="snapshotText" rows="10" cols="60" placeholder="快照 JSON" />
  </main>
</template>
