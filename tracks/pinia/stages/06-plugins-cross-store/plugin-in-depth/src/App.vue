<script setup>
import { onMounted, ref } from 'vue'
import { useCounterStore } from './stores/counter'

const store = useCounterStore()
const stored = ref('')

function readStorage() {
  stored.value = localStorage.getItem('pinia-lab:persist-counter') || '（空）'
}

function clearAndReload() {
  localStorage.removeItem('pinia-lab:persist-counter')
  location.reload()
}

onMounted(readStorage)
</script>

<template>
  <main>
    <p>PINIA-6.2 · 插件详解</p>
    <h1>实现持久化插件</h1>
    <p>count：{{ store.count }}</p>
    <p>localStorage 中的值：{{ stored }}</p>
    <button @click="store.increment()">+1</button>
    <button @click="readStorage">读取存储内容</button>
    <button @click="clearAndReload">清空本地存储并刷新</button>
    <p>提示：补全插件后点击 +1，刷新页面，count 应保留。</p>
  </main>
</template>
