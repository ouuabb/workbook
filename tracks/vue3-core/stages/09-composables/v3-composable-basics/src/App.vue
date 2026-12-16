<script setup>
import { useCounter } from './useCounter.js'

// 已在 setup 顶层调用；完成后把 count 与 double 接到模板
const { count, double, inc } = useCounter(2)
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-9.1.1 · 自定义 hooks</p>
      <h1>自定义 hooks 是什么</h1>
      <p class="hint">
        在 <code>src/useCounter.js</code> 里实现组合式函数，页面只负责调用并解构返回值。
      </p>
      <p class="value">
        count：<strong>{{ count }}</strong> · double：<strong>{{ double }}</strong>
      </p>
      <button type="button" @click="inc">加 2</button>
    </section>
  </main>
</template>
