<script setup>
import { useCounterStore } from './stores/counter'

const store = useCounterStore()
</script>

<template>
  <main>
    <p>PINIA-2.1 · Setup Store</p>
    <h1>Setup Store 怎么写</h1>
    <p>count：{{ store.count }}，double：{{ store.double }}</p>
    <button @click="store.increment?.()">加一</button>
    <button @click="store.decrement?.()">减一</button>
    <button @click="store.reset?.()">重置</button>
  </main>
</template>
