<script setup>
import { getActivePinia } from 'pinia'
import { useSettingsStore } from './stores/settings'

// 只有在 app.use(pinia) 执行后，getActivePinia() 才能拿到当前实例
const activePinia = getActivePinia()
const store = activePinia ? useSettingsStore() : null
</script>

<template>
  <main>
    <p>PINIA-1.2 · 安装创建与初始化</p>
    <h1>安装 Pinia 并读取初始状态</h1>
    <template v-if="store">
      <p>当前主题：{{ store.theme }}（深色：{{ store.isDark ? '是' : '否' }}）</p>
      <button @click="store.toggleTheme()">切换主题</button>
    </template>
    <p v-else>尚未安装 Pinia：请补全 src/main.js 的 TODO。</p>
  </main>
</template>
