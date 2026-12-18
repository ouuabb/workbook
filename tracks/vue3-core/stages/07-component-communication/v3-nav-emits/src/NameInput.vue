<script setup>
import { ref } from 'vue'

const draft = ref('')
// TODO：定义 emit('change', draft)，并在输入时触发
</script>

<template>
  <label>
    名字
    <input v-model="draft" placeholder="输入名字" />
  </label>
</template>
