<script setup>
import { computed } from 'vue'
import { useBoundaryStore } from './stores/boundary'

const store = useBoundaryStore()
const stateKeys = computed(() => Object.keys(store.$state).join('、') || '（空）')
</script>

<template>
  <main>
    <p>PINIA-2.2 · Setup Store 边界</p>
    <h1>Setup Store 的 $state 与 $reset 边界</h1>
    <p>count：{{ store.count }}，double：{{ store.double }}，label：{{ store.label }}</p>
    <p>$state 的键：{{ stateKeys }}</p>
    <p>typeof store.$reset：{{ typeof store.$reset }}</p>
    <button @click="store.increment?.()">加一</button>
    <button @click="store.resetCount?.()">手动重置</button>
  </main>
</template>
