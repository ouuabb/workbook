<script setup>
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { addAdminRoute, removeAdminRoute, currentRole } from './router'

const route = useRoute()
const router = useRouter()
const role = ref('guest')

const hasAdmin = ref(router.hasRoute('admin'))

function toggleAdminRoute() {
  if (hasAdmin.value) removeAdminRoute()
  else addAdminRoute()
  hasAdmin.value = router.hasRoute('admin')
}

function toggleRole() {
  role.value = role.value === 'admin' ? 'guest' : 'admin'
  currentRole.value = role.value
}
</script>

<template>
  <main class="page">
    <header>
      <p class="eyebrow">ROUTER4-5.2 · 权限与动态路由</p>
      <h1>路由 meta 与权限、动态路由</h1>
      <div class="actions">
        <button @click="toggleAdminRoute">{{ hasAdmin ? '移除管理员路由' : '添加管理员路由' }}</button>
        <button @click="toggleRole">切换角色（当前：{{ role }}）</button>
      </div>
      <nav>
        <RouterLink to="/">首页</RouterLink>
        <RouterLink v-if="hasAdmin" to="/admin">管理员页 /admin</RouterLink>
        <RouterLink to="/login">登录页</RouterLink>
      </nav>
    </header>
    <section class="panel">
      <p>hasRoute('admin')：<code>{{ hasAdmin }}</code></p>
      <p>当前路径：<code>{{ route.fullPath }}</code></p>
      <p>当前 name：<code>{{ route.name ?? '未匹配' }}</code></p>
    </section>
    <RouterView />
  </main>
</template>

<style scoped>
.page { max-width: 680px; margin: 2rem auto; font-family: system-ui, sans-serif; line-height: 1.6; }
.eyebrow { color: #666; margin: 0; }
.actions { display: flex; gap: 0.5rem; flex-wrap: wrap; }
nav { margin-top: 0.5rem; }
nav a { margin-right: 1rem; }
nav .router-link-active { font-weight: 700; }
.panel { background: #f6f8fa; padding: 0.75rem 1rem; border-radius: 6px; }
</style>
