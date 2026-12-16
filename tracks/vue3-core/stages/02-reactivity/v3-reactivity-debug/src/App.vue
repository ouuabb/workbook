<script setup>
import { reactive } from 'vue'

let state = reactive({
  theme: 'light',
  count: 0,
})

// BUG 1：解构出来的是值副本
const { count } = state

function toggleTheme() {
  // BUG 2：整体替换 reactive 变量会断掉依赖
  state = reactive({ ...state, theme: state.theme === 'light' ? 'dark' : 'light' })
}

function increment() {
  state.count += 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.3.4 · 排查响应式丢失</p>
      <h1>响应式丢失怎么排查</h1>
      <p class="hint">这个页面有取错引用和整体替换两个问题，逐个修复。</p>
      <p class="value">
        theme：<strong>{{ state.theme }}</strong>，count：<strong>{{ count }}</strong>
      </p>
      <button type="button" @click="toggleTheme">切换主题</button>
      <button type="button" @click="increment">加 1</button>
    </section>
  </main>
</template>
