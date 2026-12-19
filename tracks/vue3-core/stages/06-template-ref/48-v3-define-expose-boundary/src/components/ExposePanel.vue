<script setup>
import { ref } from 'vue'

const inputEl = ref(null)
const text = ref('内部草稿')

function focus() {
  inputEl.value?.focus()
}

function clear() {
  text.value = ''
}

// TODO：只暴露 focus 和 clear，不要把 text 暴露出去
</script>

<template>
  <div class="box">
    <p class="small">内部状态：{{ text }}</p>
    <input ref="inputEl" v-model="text" placeholder="子组件内部输入框" />
  </div>
</template>
