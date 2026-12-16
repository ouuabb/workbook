<script setup>
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const route = useRoute()
const router = useRouter()

// TODO: 用 router.resolve({ name: 'item', params: { id: 42 }, query: { tab: 'info' } })
// 得到解析结果并赋给 resolved
const resolved = ref(null)

function goItem() {
  // TODO: 用 router.push({ name: 'item', params: { id: 7 } }) 跳转
}

const resolvedPath = computed(() => (resolved.value ? resolved.value.fullPath : '待实现'))
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-6.2 · 路由对象</p>
      <h1>路由对象（$router/$route、useRouter/useRoute、resolve）</h1>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <button @click="goItem">用 push 跳到 /items/7</button>
      </nav>
    </header>
    <section class="panel">
      <p>当前 fullPath：<code>{{ route.fullPath }}</code></p>
      <p>当前 path：<code>{{ route.path }}</code></p>
      <p>当前 name：<code>{{ route.name ?? '未匹配' }}</code></p>
      <p>matched 数量：<code>{{ route.matched.length }}</code></p>
      <p>解析结果 resolved.fullPath：<code>{{ resolvedPath }}</code></p>
    </section>
    <RouterView />
  </main>
</template>

<style scoped>
.page { max-width: 680px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
nav { display: flex; gap: 1rem; align-items: center; }
nav .router-link-active { font-weight: 700; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
</style>
