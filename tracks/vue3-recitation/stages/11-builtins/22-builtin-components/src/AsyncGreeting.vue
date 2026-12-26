<script setup>
import { ref } from 'vue'

const text = ref('')
await new Promise((resolve) => setTimeout(resolve, 800))
text.value = '异步内容已加载'
</script>

<template>
  <p class="value">{{ text }}</p>
</template>
