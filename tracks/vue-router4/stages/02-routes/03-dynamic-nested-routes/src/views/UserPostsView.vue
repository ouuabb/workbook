<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section class="nested">
    <h3>用户 {{ route.params.id }} 的帖子</h3>
    <p>这是嵌套子路由 UserPostsView。</p>
  </section>
</template>
