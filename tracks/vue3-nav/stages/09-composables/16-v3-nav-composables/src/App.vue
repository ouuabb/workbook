<script setup>
import { useCounter } from './composables/useCounter'

const left = useCounter(0)
const right = useCounter(10)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-9.1 · 组合式函数</p>
      <h1>组合式函数：把逻辑装进 use 函数</h1>
      <div class="panel">
        <p class="value">左侧：{{ left.count }}，两倍：{{ left.double }}</p>
        <button type="button" @click="left.increment()">加一</button>
        <button type="button" @click="left.reset()">重置</button>
      </div>
      <div class="panel">
        <p class="value">右侧：{{ right.count }}，两倍：{{ right.double }}</p>
        <button type="button" @click="right.increment()">加一</button>
        <button type="button" @click="right.reset()">重置</button>
      </div>
    </section>
  </main>
</template>
