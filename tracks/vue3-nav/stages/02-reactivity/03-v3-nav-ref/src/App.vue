<script setup>
import { ref } from 'vue'

// TODO：声明 count = ref(0)
// TODO：实现 add() 与 reset()
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.1 · ref</p>
      <h1>ref：单个值的响应式盒子</h1>
      <p class="value">当前计数：{{ count ?? '待实现' }}</p>
      <p class="controls">
        <button type="button" @click="add?.()">加一</button>
        <button type="button" :disabled="!count" @click="reset?.()">清零</button>
      </p>
    </section>
  </main>
</template>
