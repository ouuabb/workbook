<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <section>
    <h2>NotFoundView</h2>
    <p>未匹配地址：<code>{{ route.fullPath }}</code></p>
  </section>
</template>
