<script setup>
import { ref } from 'vue'

const count = ref(0)
</script>

<template>
  <div class="box">
    <p class="value">Tab A 计数：{{ count }}</p>
    <button @click="count += 1">Tab A 加一</button>
  </div>
</template>
