<script setup>
import { computed, ref } from 'vue'

const price = 30
// TODO：声明 quantity = ref(1)
// TODO：用 computed 派生 total 与 discount（total >= 100 时打九折）
// TODO：实现 add() 与 remove()，数量最少为 1
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-3.1 · computed</p>
      <h1>computed：算出来的值</h1>
      <p class="value">数量：{{ quantity ?? '待实现' }}</p>
      <p class="controls">
        <button type="button" @click="remove?.()">减一</button>
        <button type="button" @click="add?.()">加一</button>
      </p>
      <p class="value">总价：{{ total ?? '待实现' }}</p>
      <p class="value">折后价：{{ discount ?? '待实现' }}</p>
    </section>
  </main>
</template>
