<script setup>
import { useCounterStore } from '../stores/counter'

const store = useCounterStore()
</script>

<template>
  <section class="panel">
    <h2>面板 B（只读）</h2>
    <p>共享 count：{{ store.count ?? 'TODO' }}</p>
    <p>共享 double：{{ store.double ?? 'TODO' }}</p>
  </section>
</template>

<style scoped>
.panel { border: 1px solid #ddd; border-radius: 6px; padding: 0.75rem 1rem; }
</style>
