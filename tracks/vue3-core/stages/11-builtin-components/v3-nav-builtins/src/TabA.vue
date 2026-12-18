<script setup>
import { ref } from 'vue'
const text = ref('')
</script>

<template>
  <div class="panel">
    <label>
      TabA
      <input v-model="text" placeholder="TabA 输入" />
    </label>
  </div>
</template>
