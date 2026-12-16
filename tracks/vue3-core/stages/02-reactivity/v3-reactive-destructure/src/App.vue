<script setup>
import { reactive } from 'vue'

const state = reactive({
  count: 0,
  label: '点击加 1',
})

// BUG：解构出来的是普通值副本，不是响应式
const { count, label } = state

function increment() {
  state.count += 1
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.2.4 · 解构丢响应式</p>
      <h1>reactive 解构为什么丢响应式</h1>
      <p class="hint">模板绑定的是值副本，按钮改的却是代理属性。</p>
      <p class="value">count：<strong>{{ count }}</strong></p>
      <p class="hint">{{ label }}</p>
      <button type="button" @click="increment">加 1</button>
    </section>
  </main>
</template>
