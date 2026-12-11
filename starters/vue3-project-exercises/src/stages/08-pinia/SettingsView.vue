<script setup>
/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 本文件职责：设置外壳：设置页的嵌套 RouterView 和二级导航。
 * 本阶段目标：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。
 * 关键知识点：Options Store、$patch、$subscribe、插件、provide / inject、$refs / $parent
 * 阅读顺序：pinia.js → settings.js → SettingsView.vue → SettingsGeneralView.vue → OptionsApiLab.vue
 *
 * 练习版：先读本文件里的 TODO 和阶段 README，再补代码；卡住 20 分钟再对照参考版。 *
 * 对应 zx 笔记（知识点说明优先引用这些笔记）：
 * - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 * - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 * - [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
 *
 */

import { RouterLink, RouterView } from 'vue-router'

/*
 * 练习指导 · 阶段 08（设置外壳，已完成）
 *
 * 本文件练什么：嵌套路由的“父级只做布局 + 第二个 RouterView 出口”。
 *   输入：无 props；子路由由 ../09-router/index.js 的 children 决定。
 *   输出：页头 + .settings-nav 二级导航 + <RouterView />（子页面渲染在这里）。
 *
 * 路由对应关系：
 *   /settings          → 空子路由 redirect 到 settings-general，本文件不单独渲染内容
 *   /settings/general  → SettingsGeneralView
 *   /settings/data     → SettingsDataView
 *
 * 验收：
 *   - 访问 /settings，地址自动变 /settings/general，只渲染一次页头；
 *   - 点“通用/数据”，只有 <RouterView /> 区域变化，导航不闪；
 *   - 刷新 /settings/data 仍是数据页（History 模式由 Vite 回退）。
 *
 * 常见错误：
 *   - 把子页面内容直接写进本文件，嵌套路由失去意义；
 *   - 忘记 <RouterView />，地址变了但下面空白；
 *   - 二级导航用 to="/settings"（会又触发 redirect）。
 *
 * 参考版：starters/vue3-project/src/stages/08-pinia/SettingsView.vue
 */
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
