<script setup>
import { reactive } from 'vue'

let state = reactive({ theme: 'light' })

function toggle() {
  // BUG：整体替换 reactive 变量会断掉模板对旧代理的依赖
  state = reactive({ theme: state.theme === 'light' ? 'dark' : 'light' })
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.2.5 · 整体替换</p>
      <h1>reactive 整体替换为什么丢响应式</h1>
      <p class="hint">依赖登记在旧代理上，换掉变量不会让新代理接管渲染。</p>
      <p class="value">theme：<strong>{{ state.theme }}</strong></p>
      <button type="button" @click="toggle">切换主题</button>
    </section>
  </main>
</template>
