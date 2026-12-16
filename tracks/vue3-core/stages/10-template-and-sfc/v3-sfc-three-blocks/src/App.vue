<script setup>
import { ref } from 'vue'
import StatLabel from './StatLabel.vue'

const count = ref(1)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-10.2.1 · 单文件组件</p>
      <h1>单文件组件的三块</h1>
      <p class="hint">补全 <code>src/StatLabel.vue</code> 的三块，再在下面渲染它。</p>
      <StatLabel label="请求数" :count="count" />
      <p class="value">父组件 count：<strong>{{ count }}</strong></p>
      <button type="button" @click="count += 1">加 1</button>
    </section>
  </main>
</template>
