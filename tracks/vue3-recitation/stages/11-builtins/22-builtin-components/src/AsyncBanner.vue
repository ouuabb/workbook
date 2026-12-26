<script setup>
import { ref } from 'vue'

const text = ref('defineAsyncComponent 内容已加载')
</script>

<template>
  <p class="value">{{ text }}</p>
</template>
