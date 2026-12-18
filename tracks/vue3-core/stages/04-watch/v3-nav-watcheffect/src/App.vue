<script setup>
import { ref, watchEffect } from 'vue'

// TODO：声明 keyword 与 output
// TODO：用 watchEffect 监听 keyword，读取 onCleanup 取消上一次定时器，300ms 后更新 output
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-4.2 · watchEffect</p>
      <h1>watchEffect：自动收集依赖的副作用</h1>
      <label>
        搜索
        <input v-model="keyword" placeholder="输入关键词" />
      </label>
      <p class="value">{{ output || '等待输入' }}</p>
    </section>
  </main>
</template>
