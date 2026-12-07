<script setup>
/**
 * 阶段 08-settings · 设置与状态持久化
 *
 * 本文件职责：设置外壳：设置页的嵌套 RouterView 和二级导航。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。
 */

import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="page-head">
    <h1>设置</h1>
    <p class="lead">这里是嵌套路由：设置页本身只负责导航。</p>
  </div>

  <nav class="settings-nav">
    <RouterLink to="/settings/general">通用</RouterLink>
    <RouterLink to="/settings/data">数据</RouterLink>
  </nav>

  <RouterView />
</template>
