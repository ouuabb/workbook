<script setup>
import { ref } from 'vue'
const text = ref('')
</script>

<template>
  <div class="panel">
    <label>
      TabB
      <input v-model="text" placeholder="TabB 输入" />
    </label>
  </div>
</template>
