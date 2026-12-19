<script setup>
import { useOptionsThisStore } from './stores/options-this'

const store = useOptionsThisStore()
</script>

<template>
  <main>
    <p>PINIA-3.2 · this、重置与 action 互调</p>
    <h1>Options Store 的 this 与 $reset</h1>
    <p>count：{{ store.count }}，double：{{ store.double }}，quadruple：{{ store.quadruple }}</p>
    <button @click="store.increment?.()">+1</button>
    <button @click="store.addTwice?.()">连续两次 +1</button>
    <button @click="store.$reset()">$reset 重置</button>
  </main>
</template>
