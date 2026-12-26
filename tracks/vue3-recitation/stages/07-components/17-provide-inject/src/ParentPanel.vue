<script setup>
import { provide, ref } from 'vue'
import DeepChild from './DeepChild.vue'

// 这里的 sourceText 是 ParentPanel 自己的响应式源值
const sourceText = ref('来自 ParentPanel')

// TODO 2：用 provide('source', sourceText.value) 覆盖同名 key
// 注意：传的是当前字符串值，不是 ref 本身；之后 sourceText 变化不会让注入的字符串更新

function toggleSourceText() {
  sourceText.value = sourceText.value === '来自 ParentPanel' ? 'ParentPanel 已改名' : '来自 ParentPanel'
}
</script>

<template>
  <div class="panel-card">
    <h2>中间层 ParentPanel</h2>
    <p class="value">ParentPanel 的 source 源值：<strong>{{ sourceText }}</strong></p>
    <button type="button" @click="toggleSourceText">切换 ParentPanel 的 source 源值</button>
    <DeepChild />
  </div>
</template>
