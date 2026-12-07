<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <div class="page-head">
    <h1>页面不存在</h1>
    <p class="lead">
      没有找到 <code>{{ route.fullPath }}</code>。
    </p>
    <p class="hint"><RouterLink to="/">回到工作台</RouterLink></p>
  </div>
</template>
