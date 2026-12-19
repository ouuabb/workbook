<script setup>
import { ref, reactive } from 'vue'

// TODO：按注释创建状态
// 1. entries 需要整体替换，用 ref(['A']) 保存数组
// 2. filter 是一组互相关联的字段，用 reactive({ keyword: '', onlyActive: false })

// TODO：实现 replaceEntries：entries.value = ['B', 'C']
function replaceEntries() {
  // TODO
}

// TODO：实现 updateKeyword：filter.keyword = 'vue'
function updateKeyword() {
  // TODO
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-2.3.1 · ref 还是 reactive</p>
      <h1>ref 与 reactive 怎么选</h1>
      <p class="hint">需要整体替换的用 <code>ref</code>，一组字段用 <code>reactive</code>。</p>
      <p class="value">entries：<strong>{{ entries }}</strong></p>
      <p class="value">keyword：<strong>{{ filter.keyword || '（空）' }}</strong></p>
      <button type="button" @click="replaceEntries">整体替换 entries</button>
      <button type="button" @click="updateKeyword">更新 keyword</button>
    </section>
  </main>
</template>
