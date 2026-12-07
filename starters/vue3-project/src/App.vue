<script setup>
import { provide } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import ToastHost from './components/ToastHost.vue'
import { useSettingsStore } from './stores/settings'

const settings = useSettingsStore()

// provide / inject：App 把设置对象提供给整棵组件树。
// 子组件不需要逐层 props，就能读到全局设置。
provide('appSettings', settings)
</script>

<template>
  <header class="site-header">
    <div class="site-header-inner">
      <RouterLink class="brand" to="/">API 调试台</RouterLink>
      <nav class="nav" aria-label="主导航">
        <RouterLink to="/">工作台</RouterLink>
        <RouterLink to="/collections">集合</RouterLink>
        <RouterLink to="/history">历史</RouterLink>
        <RouterLink to="/environments">环境</RouterLink>
        <RouterLink to="/settings/general">设置</RouterLink>
      </nav>
    </div>
  </header>

  <main class="container">
    <RouterView />
  </main>

  <footer class="site-footer">
    纯前端练习项目。请求直接发往公开 API；数据只保存在当前浏览器的 localStorage。
  </footer>

  <ToastHost />
</template>
