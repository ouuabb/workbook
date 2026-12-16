<script setup>
import { onMounted, onUnmounted, ref } from 'vue'
import { useCounterStore } from './stores/counter'

const store = useCounterStore()
const logs = ref([])

// TODO（PINIA-5.1）：在 onMounted 中注册 store.$subscribe
// 1. 回调记录 mutation.type 与当前 state.count 到 logs
// 2. 保存返回的停止函数，并在 onUnmounted 中调用

function patchObject() {
  // TODO（PINIA-5.1）：用对象形式修改：store.$patch({ count: store.count + 1 })
}

function patchFunction() {
  // TODO（PINIA-5.1）：用函数形式修改：store.$patch((state) => { state.count += state.step })
}
</script>

<template>
  <main>
    <p>PINIA-5.1 · $patch 与 $subscribe</p>
    <h1>用 $patch 修改 state，用 $subscribe 监听变化</h1>
    <p>count：{{ store.count }}，step：{{ store.step }}</p>
    <button @click="patchObject">对象 $patch +1</button>
    <button @click="patchFunction">函数 $patch 加 step</button>
    <p>订阅日志：</p>
    <ul>
      <li v-for="(log, index) in logs" :key="index">{{ log }}</li>
    </ul>
  </main>
</template>
