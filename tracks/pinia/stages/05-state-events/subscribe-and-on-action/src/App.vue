<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useEntriesStore } from './stores/entries'

const store = useEntriesStore()
const url = ref('')
const logs = ref([])

// TODO（PINIA-5.2）：注册两个订阅并保存停止函数
// 1. store.$subscribe((mutation) => { ... })，记录 mutation.type 与变化后的条目数
// 2. store.$onAction(({ name, after, onError }) => { ... })
//    - 入口记录 action start
//    - after(result) 记录 action done 与返回值
//    - onError(error) 记录 action fail 与错误信息
// 3. 在 onUnmounted 中调用两个停止函数

function add() {
  try {
    store.addEntry(url.value)
  } catch (error) {
    // 错误仍会先触发 $onAction 的 onError，这里只防止页面出现未捕获异常
    logs.value.push('页面捕获：' + error.message)
  }
}

function clear() {
  store.clear()
}
</script>

<template>
  <main>
    <p>PINIA-5.2 · $subscribe 与 $onAction</p>
    <h1>监听 state 变化与 action 调用</h1>
    <input v-model="url" placeholder="输入要添加的 URL" />
    <button @click="add">添加</button>
    <button @click="clear">清空</button>
    <p>当前条目：{{ store.entries.length }} 条</p>
    <ul>
      <li v-for="entry in store.entries" :key="entry.id">{{ entry.url }}</li>
    </ul>
    <p>订阅日志：</p>
    <ul>
      <li v-for="(log, index) in logs" :key="index">{{ log }}</li>
    </ul>
  </main>
</template>
