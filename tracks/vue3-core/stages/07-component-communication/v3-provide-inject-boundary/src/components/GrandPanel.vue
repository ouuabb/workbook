<script setup>
import { inject } from 'vue'
import { THEME_KEY } from '../key.js'

// TODO：用 inject(THEME_KEY, fallback) 读取主题
const theme = { mode: '待实现', accent: '-' }
</script>

<template>
  <div class="box">
    <p class="small">GrandPanel（Provider 子树内的后代）</p>
    <p>主题模式：<strong>{{ theme.mode }}</strong>，强调色：{{ theme.accent }}</p>
  </div>
</template>
