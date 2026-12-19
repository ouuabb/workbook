<script setup>
import { reactive } from 'vue'

const state = reactive({
  theme: 'light',
  clicks: 0,
})

// TODO：完成两个函数
function toggleTheme() {
  // TODO：在 state.theme 上切换 'light' / 'dark'
}

function countClick() {
  // TODO：让 state.clicks 加 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.2.1 · reactive</p>
      <h1>reactive 是什么</h1>
      <p class="hint">
        <code>reactive</code> 用 Proxy 包住对象，属性读写在 getter/setter 里被追踪。
      </p>
      <p class="value">
        theme：<strong>{{ state.theme }}</strong>，clicks：<strong>{{ state.clicks }}</strong>
      </p>
      <button type="button" @click="toggleTheme">切换主题</button>
      <button type="button" @click="countClick">点一下</button>
    </section>
  </main>
</template>
