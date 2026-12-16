<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section>
    <h2>条目 {{ route.params.id }}</h2>
    <p>fullPath：<code>{{ route.fullPath }}</code></p>
    <p>matched 数量：<code>{{ route.matched.length }}</code></p>
  </section>
</template>
