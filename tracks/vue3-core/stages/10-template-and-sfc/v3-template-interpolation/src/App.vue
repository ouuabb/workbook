<script setup>
import { computed, ref } from 'vue'

const path = ref('/docs/guide')
const raw = ref('<b>未转义</b>')
const segments = computed(() => path.value.split('/').filter(Boolean))
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-10.1.1 · 模板插值</p>
      <h1>模板插值</h1>
      <p class="hint">用双大括号把数据显示为纯文本；不要把 raw 交给 v-html。</p>
      <!-- TODO：把下面几处占位替换成插值表达式，并把 title 改成绑定 -->
      <p>当前路径：<code>待实现</code></p>
      <p>路径段数：<strong>待实现</strong></p>
      <p>原样显示：<span>待实现</span></p>
      <p><a href="/docs/guide" title="待实现">链接的 title 也要用 :title 绑定 path</a></p>
    </section>
  </main>
</template>
