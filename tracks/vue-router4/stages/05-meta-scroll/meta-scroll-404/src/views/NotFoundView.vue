<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const path = computed(() => route.fullPath)

function goHome() {
  router.push('/')
}
</script>

<template>
  <section>
    <h2>404 页面不存在</h2>
    <p>你访问的地址：<code>{{ path }}</code></p>
    <button @click="goHome">返回首页</button>
  </section>
</template>
