<script setup>
import { storeToRefs } from 'pinia'
import { useCounterStore } from './stores/counter'

const store = useCounterStore()

// TODO（PINIA-4.1）：改用 storeToRefs(store) 取出 count、double
// 当前直接解构拿到的是初始快照；点击按钮后 action 会修改 store，但页面不会更新
const { count, double } = store
</script>

<template>
  <main>
    <p>PINIA-4.1 · state、getters、actions 与 storeToRefs</p>
    <h1>用 storeToRefs 保持响应式</h1>
    <p>count：{{ count }}，double：{{ double }}</p>
    <button @click="store.increment()">加一</button>
  </main>
</template>
