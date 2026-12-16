<script setup>
import { inject } from 'vue'
import { THEME_KEY } from '../key.js'

// TODO：用 inject(THEME_KEY, fallback) 读取主题；这里不在 Provider 子树内
const theme = { mode: '待实现', accent: '-' }
</script>

<template>
  <div class="box">
    <p class="small">OrphanPanel（Provider 子树外的兄弟组件）</p>
    <p>主题模式：<strong>{{ theme.mode }}</strong>，强调色：{{ theme.accent }}</p>
  </div>
</template>
