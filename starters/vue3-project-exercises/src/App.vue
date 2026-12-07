<script setup>
/**
 * 根组件。
 *
 * 知识点：
 * - provide 向所有后代提供只读信息。
 * - computed 汇总当前页面标题。
 * - RouterLink 负责声明式导航。
 */
import { computed, provide } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import ToastHost from './components/ToastHost.vue'
import { useSessionStore } from './stores/session.js'
import { useUiStore } from './stores/ui.js'

const route = useRoute()
const session = useSessionStore()
const ui = useUiStore()

// 后代组件可以用 inject('appName') 读取。
provide('appName', '阅读清单')

const pageTitle = computed(() => route.meta.title || '阅读清单')
</script>

<template>
  <div class="app" :class="{ 'app--compact': ui.compact }">
    <header class="topbar">
      <div class="topbar__inner">
        <RouterLink class="brand" to="/">阅读清单</RouterLink>

        <nav v-if="session.hasName" class="nav" aria-label="主导航">
          <RouterLink to="/">首页</RouterLink>
          <RouterLink to="/books">书单</RouterLink>
          <RouterLink to="/stats">统计</RouterLink>
          <RouterLink to="/settings">设置</RouterLink>
        </nav>

        <span v-if="session.hasName" class="reader">{{ session.displayName }}</span>
      </div>
    </header>

    <main class="main">
      <p class="eyebrow">{{ pageTitle }}</p>
      <RouterView />
    </main>

    <footer class="footer">
      <span>Vue 3 综合练习 · 极简版</span>
    </footer>

    <ToastHost />
  </div>
</template>
