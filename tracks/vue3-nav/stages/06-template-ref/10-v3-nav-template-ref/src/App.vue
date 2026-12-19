<script setup>
import { onMounted, onUpdated, ref } from 'vue'

// TODO：声明 inputEl、text、length
// TODO：onMounted 中让 inputEl 聚焦
// TODO：onUpdated 中更新 length
// TODO：实现 focus()
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-6.1 · 模板 ref</p>
      <h1>模板 ref：拿到 DOM 和组件实例</h1>
      <input ref="inputEl" v-model="text" placeholder="输入内容" />
      <p class="value">当前长度：{{ length ?? '待实现' }}</p>
      <button type="button" @click="focus?.()">聚焦</button>
    </section>
  </main>
</template>
