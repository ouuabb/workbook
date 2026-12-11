<script setup>
/**
 * 阶段 08-pinia · Pinia 专项：Store、插件与持久化
 *
 * 【本文件在教什么】
 * 1. 嵌套路由的“外壳组件”长什么样：它只负责标题、二级导航和 `<RouterView />`，
 *    自己不保存任何设置数据。子路由（general / data）渲染在第二个 RouterView 里。
 * 2. 父子路径的关系：路由表里 `/settings` 的组件就是本文件，子路由 `general` / `data` 是相对路径，
 *    访问地址是 `/settings/general`、`/settings/data`；本文件只用 `to="/settings/general"` 这种绝对写法。
 * 3. 导航链接的 active 状态由 vue-router 自动加类名（`router-link-active` / `router-link-exact-active`），
 *    样式在 src/styles.css 的 `.settings-nav a…` 里，组件不需要自己判断当前路由。
 *
 * 【API 最小用法】
 *   import { RouterLink, RouterView } from 'vue-router'
 *   <RouterLink to="/settings/general">通用</RouterLink>
 *   <RouterView />            // 子路由的出口
 *   // 路由表（09-router/index.js）：
 *   { path: '/settings', component: SettingsView, children: [
 *       { path: '', redirect: { name: 'settings-general' } },
 *       { path: 'general', name: 'settings-general', component: … },
 *       { path: 'data',    name: 'settings-data',    component: … },
 *   ] }
 *
 * 【在本项目的数据流】
 *   点击“设置”导航 → 进入 /settings/general
 *     → 09-router 的 `''` 子路由把 /settings 重定向到 settings-general
 *     → 本文件渲染标题和两个二级链接
 *     → 子路由组件（SettingsGeneralView / SettingsDataView）渲染进 `<RouterView />`
 *   切二级页时本文件不会卸载，只有子 RouterView 的内容替换——这就是“外壳”的意义。
 *
 * 【常见错误】
 *   1. 以为父路由组件会自动渲染子组件：必须在父组件模板里手写 `<RouterView />`，否则子页面什么都不显示。
 *   2. 在父组件里写死“当前是哪个子页”的判断：active 类名和子路由状态交给 vue-router，不要自己维护一份。
 *   3. 子路由 path 写成绝对路径 `/settings/general`：嵌套路由里应写相对路径 `general`，
 *      否则会脱离父级布局，甚至和父路由重复匹配。
 *   4. 把全局设置数据放进本文件：外壳组件只为布局而存在，数据在 settings store 里。
 *   5. 忘记 import RouterLink / RouterView：它们不是全局注册的，`<script setup>` 里不 import 会渲染成未知标签。
 *   6. 用 `<a href>` 代替 RouterLink：会整页刷新，Pinia 状态和滚动位置都会丢。
 *
 * 【阅读顺序】
 *   09-router/index.js 里搜 /settings（先看清路由结构）→ 本文件（外壳）
 *   → SettingsGeneralView.vue（通用设置）→ SettingsDataView.vue（数据清理）
 *   → 01-shell/App.vue（为什么这个 RouterView 是“第二层”）。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 *   - [Vue Router 官方文档](https://router.vuejs.org/zh/)
 *   - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 */

import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="page-head">
    <h1>设置</h1>
    <p class="lead">这里是嵌套路由：设置页本身只负责导航。</p>
  </div>

  <!-- 二级导航：两个子路由的入口。active 类名由 vue-router 自动添加，样式里直接用它高亮。 -->
  <nav class="settings-nav">
    <RouterLink to="/settings/general">通用</RouterLink>
    <RouterLink to="/settings/data">数据</RouterLink>
  </nav>

  <!-- 子路由出口：/settings/general 渲染 SettingsGeneralView，/settings/data 渲染 SettingsDataView。 -->
  <RouterView />
</template>
