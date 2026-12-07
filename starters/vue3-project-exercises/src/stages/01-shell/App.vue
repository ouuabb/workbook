<script setup>
/**
 * 阶段 01-shell · 应用外壳与入口
 *
 * 本文件职责：全局外壳：顶部导航、RouterView、ToastHost，以及 provide 的设置对象。
 * 本阶段目标：先理解项目怎样启动、导航从哪里来、全局设置怎样提供。
 * 关键知识点：createApp、Pinia 与 Router 的安装顺序、provide / inject、RouterLink / RouterView
 * 阅读顺序：src/main.js → src/App.vue → src/styles.css
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

import { provide } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import ToastHost from '../07-feedback/ToastHost.vue'
import { useSettingsStore } from '../08-settings/settings.js'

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
