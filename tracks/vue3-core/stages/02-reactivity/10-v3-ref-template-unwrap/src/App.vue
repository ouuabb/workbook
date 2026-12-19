<script setup>
import { ref } from 'vue'

const count = ref(0)
const keyword = ref('')
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.1.3 · 模板自动解包</p>
      <h1>ref 在模板里自动解包</h1>
      <p class="hint">
        模板里访问顶层 ref 会自动取 <code>.value</code>，不要手写 <code>.value</code>。
      </p>
      <!-- TODO：把下面两处 .value 去掉 -->
      <p class="value">count：<strong>{{ count.value }}</strong></p>
      <button type="button" @click="count++">加 1</button>
      <p class="hint">关键词：{{ keyword.value }}</p>
      <input v-model="keyword" />
    </section>
  </main>
</template>
