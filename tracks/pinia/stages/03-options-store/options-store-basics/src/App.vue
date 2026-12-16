<script setup>
import { useOptionsCounterStore } from './stores/options-counter'

const store = useOptionsCounterStore()
</script>

<template>
  <main>
    <p>PINIA-3.1 · Options Store</p>
    <h1>Options Store 怎么写</h1>
    <p>count：{{ store.count }}，double：{{ store.double }}</p>
    <button @click="store.increment?.(1)">加一</button>
    <button @click="store.increment?.(5)">加五</button>
  </main>
</template>
