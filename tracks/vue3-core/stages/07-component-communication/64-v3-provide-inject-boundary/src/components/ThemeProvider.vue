<script setup>
import { provide } from 'vue'
import { THEME_KEY } from '../key.js'

// TODO：提供主题对象 { mode: 'dark', accent: '#7c3aed' }
</script>

<template>
  <section class="box">
    <p class="small">ThemeProvider 子树开始</p>
    <slot />
    <p class="small">ThemeProvider 子树结束</p>
  </section>
</template>
