<script setup>
import { ref, watch } from 'vue'

// TODO：声明 keyword 与 logs
// TODO：用 watch 监听 keyword，把 oldValue 与 newValue 拼成一条记录推入 logs，开启 immediate
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-4.1 · watch</p>
      <h1>watch：盯住变化再做副作用</h1>
      <label>
        关键词
        <input v-model="keyword" placeholder="输入内容" />
      </label>
      <button type="button" @click="logs = []">清空记录</button>
      <ul>
        <li v-for="(log, index) in logs" :key="index">{{ log }}</li>
      </ul>
    </section>
  </main>
</template>
