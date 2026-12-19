<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section>
    <h2>登录页</h2>
    <p>redirect 参数：<code>{{ route.query.redirect ?? '无' }}</code></p>
    <p class="hint">在页面顶部切换登录状态后，再点要访问的页面。</p>
  </section>
</template>
