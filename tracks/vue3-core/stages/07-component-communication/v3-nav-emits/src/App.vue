<script setup>
import { ref } from 'vue'
import NameInput from './NameInput.vue'

// TODO：声明 latest = ref('')
const latest = ref('')
function onChange(value) {
  latest.value = value
}
</script>

<template>
  <main class="page">
    <section class="panel">
      <p class="eyebrow">VUE3-7.2 · emits</p>
      <h1>emits：子组件向父组件汇报</h1>
      <NameInput @change="onChange" />
      <p class="value">父组件收到：{{ latest }}</p>
    </section>
  </main>
</template>
