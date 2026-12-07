<template>
  <button class="theme-toggle" type="button" @click="toggleTheme">
    {{ theme === 'day' ? '浅色主题' : '深色主题' }} · 切换
  </button>
</template>

<script setup>
import { useTheme } from '../composables/useTheme'

const { theme, toggleTheme } = useTheme()
</script>
