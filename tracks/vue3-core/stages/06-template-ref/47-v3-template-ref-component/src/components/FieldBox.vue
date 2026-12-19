<script setup>
import { ref } from 'vue'

const inputEl = ref(null)

function focus() {
  inputEl.value?.focus()
}

// TODO：用 defineExpose 暴露 focus，父组件只能调用这个动作
</script>

<template>
  <div class="box">
    <p class="small">子组件 FieldBox</p>
    <input ref="inputEl" placeholder="等我被父组件调用 focus" />
  </div>
</template>
