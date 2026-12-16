<script setup>
import { useCounterStore } from '../stores/counter'

const store = useCounterStore()

function increment() {
  store.increment?.()
}
</script>

<template>
  <section class="panel">
    <h2>面板 A</h2>
    <p>count：{{ store.count ?? 'TODO' }}</p>
    <p>double：{{ store.double ?? 'TODO' }}</p>
    <button type="button" @click="increment">加一</button>
  </section>
</template>

<style scoped>
.panel { border: 1px solid #ddd; border-radius: 6px; padding: 0.75rem 1rem; }
</style>
