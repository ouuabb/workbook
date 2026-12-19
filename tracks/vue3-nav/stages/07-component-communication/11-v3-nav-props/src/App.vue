<script setup>
import { ref } from 'vue'
import Counter from './Counter.vue'

const count = ref(0)
function increment() {
  count.value += 1
}
function reset() {
  count.value = 0
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.1 · props</p>
      <h1>props：父传子的只读输入</h1>
      <p class="value">父组件：{{ count }}</p>
      <Counter :count="count" @increment="increment" />
      <button type="button" @click="reset">重置</button>
    </section>
  </main>
</template>
