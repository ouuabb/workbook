<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section>
    <h2>登录页</h2>
    <p>redirect：<code>{{ route.query.redirect ?? '无' }}</code></p>
  </section>
</template>
