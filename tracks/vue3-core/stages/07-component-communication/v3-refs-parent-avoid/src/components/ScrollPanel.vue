<script setup>
import { ref } from 'vue'

const listEl = ref(null)
const secret = ref('内部状态：不应该被父组件直接读取')

function scrollToTop() {
  listEl.value?.scrollTo({ top: 0, behavior: 'smooth' })
}

// TODO：用 defineExpose 只暴露 scrollToTop
</script>

<template>
  <div class="box">
    <p class="small">ScrollPanel 内部 secret：{{ secret }}</p>
    <div ref="listEl" class="list">
      <p v-for="n in 20" :key="n" class="small">第 {{ n }} 行</p>
    </div>
  </div>
</template>
