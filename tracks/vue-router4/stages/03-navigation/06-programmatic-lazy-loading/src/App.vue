<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()
const historyLength = ref(window.history.length)

function refreshHistoryLength() {
  historyLength.value = window.history.length
}

// TODO: 用 router.push 跳到 /about，然后调用 refreshHistoryLength()
function goByPush() {}

// TODO: 用 router.replace 跳到命名路由 about，然后调用 refreshHistoryLength()
function goByReplace() {}

function goHome() {
  router.push('/')
  refreshHistoryLength()
}
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-3.1 · 编程式导航与懒加载</p>
      <h1>编程式导航与懒加载</h1>
      <div class="actions">
        <button @click="goByPush">push 到 /about</button>
        <button @click="goByReplace">replace 到 /about</button>
        <button @click="goHome">回到首页</button>
      </div>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ route.fullPath }}</code></p>
      <p>当前 name：<code>{{ route.name ?? '未匹配' }}</code></p>
      <p>history.length 快照：<code>{{ historyLength }}</code></p>
      <p>AboutView 是否已加载：<code>看 Network 面板的 chunk</code></p>
    </section>
    <RouterView />
  </main>
</template>

<style scoped>
.page { max-width: 680px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
button { padding: 0.4rem 0.8rem; cursor: pointer; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
</style>
