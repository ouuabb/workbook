<script setup>
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { scrollBehavior } from './router'

const route = useRoute()
const result = ref('还没有模拟')

function simulate(kind) {
  const from = { path: '/' }
  if (kind === 'saved') {
    result.value = JSON.stringify(scrollBehavior({ path: '/long' }, from, { top: 120 }))
  } else if (kind === 'hash') {
    result.value = JSON.stringify(scrollBehavior({ path: '/long', hash: '#part-2' }, from, null))
  } else {
    result.value = JSON.stringify(scrollBehavior({ path: '/long' }, from, null))
  }
}
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-5.3 · scrollBehavior</p>
      <h1>scrollBehavior 细节</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink to="/long">长页面</RouterLink>
        <RouterLink to="/long#part-2">长页面 #part-2</RouterLink>
      </nav>
      <div class="actions">
        <button @click="simulate('saved')">模拟 savedPosition</button>
        <button @click="simulate('hash')">模拟 to.hash</button>
        <button @click="simulate('default')">模拟普通前进</button>
      </div>
    </header>
    <section class="panel">
      <p>当前路径：<code>{{ route.fullPath }}</code></p>
      <p>模拟结果：<code>{{ result }}</code></p>
    </section>
    <RouterView />
  </main>
</template>

<style scoped>
.page { max-width: 680px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
nav a { margin-right: 1rem; }
nav .router-link-active { font-weight: 700; }
.actions { display: flex; gap: 0.5rem; flex-wrap: wrap; margin: 0.5rem 0; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
:deep(.spacer) { height: 60vh; }
</style>
