<script setup>
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <div class="box">
    <p class="value">Tab B 计数：{{ count }}</p>
    <button @click="count += 1">Tab B 加一</button>
  </div>
</template>
