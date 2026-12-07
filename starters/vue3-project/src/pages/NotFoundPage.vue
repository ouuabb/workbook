<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section class="page">
    <h1>页面不存在</h1>
    <p class="muted">没有找到 <code>{{ route.fullPath }}</code>。</p>
    <RouterLink class="btn" to="/">回首页</RouterLink>
  </section>
</template>
