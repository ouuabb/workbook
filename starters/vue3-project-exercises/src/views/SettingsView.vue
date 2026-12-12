<script setup>
/**
 * SettingsView.vue —— 设置页的外壳（父路由组件）
 *
 * 1. 本文件教什么
 *    父路由只负责「标题 + 页内导航 + 子路由出口」，具体内容由子路由组件渲染。
 *    这是嵌套路由最典型的用法：设置页里的两个 tab 各自有自己的 URL。
 * 2. 这些 API 的最小用法
 *    <RouterLink to="/settings/general">…</RouterLink>（active-class 自动高亮）
 *    <RouterView />（子路由组件就渲染在这里）
 * 3. 本文件在数据流里起什么作用
 *    它不读写任何 store，只做布局；数据由 SettingsGeneralView / SettingsDataView 各自负责。
 * 4. 常见错误
 *    - 在父组件里写 <RouterView /> 又忘了 /settings 的 redirect，访问 /settings 会白屏。
 *    - 用 v-if 手动切 tab：URL 不会变，刷新后回到默认 tab，也无法分享链接。
 * 5. 相关文件
 *    ../router/index.js（children 配置）、SettingsGeneralView.vue、SettingsDataView.vue
 * 6. 阅读顺序
 *    先看 router 里的 /settings 子路由配置，再回来看这里的 RouterView。
 */

//
// 【七、嵌套路由的布局作用】
// 1. 设置页有多个子页，共用左侧导航。
// 2. 父路由只渲染导航与 router-view。
// 3. 子路由决定右侧内容。
// 4. 这样切换子页不会重建导航。
//
// 【八、导航高亮】
// 1. RouterLink 的 active-class 负责高亮。
// 2. 精确匹配用 exact-active-class。
// 3. 高亮状态由当前路由决定，无需额外状态。
//
// 【九、练习】
// 1. 增加「快捷键」子页。
// 2. 记住上次打开的子页。

// ────────────────────────────────────────────────────────────
// 本文件精读（续）：设置外壳
// 它只做一件事：给 /settings 下的子路由提供导航与出口
// ────────────────────────────────────────────────────────────
//
// 【五、嵌套路由结构】
// 1. /settings 渲染 SettingsView，内部 <RouterView> 渲染子页。
// 2. /settings 本身重定向到 /settings/general。
// 3. 子路由 path 不写斜杠，相对父路由解析。
// 4. 为什么用嵌套路由而不是每页一个顶栏？
//   设置页的导航需要常驻，嵌套是最自然的表达。
//
// 【六、导航实现】
// 1. 侧边用 RouterLink，exact-active 类名自动高亮。
// 2. 为什么不用手写 active 判断？RouterLink 内置更准。
//
// 【七、练习】
// 1. 增加第三个子页「关于」。
// 2. 给子页切换加过渡动画。
//
// ────────────────────────────────────────────────────────────

</script>

<template>
  <div class="settings">
    <header class="page-head">
      <div>
        <h1 class="page-head__title">设置</h1>
        <p class="page-head__hint">主题、超时、历史保留条数与本地数据都在这里管理</p>
      </div>
    </header>

    <nav class="settings__nav" aria-label="设置分类">
      <RouterLink to="/settings/general" class="settings__tab">通用</RouterLink>
      <RouterLink to="/settings/data" class="settings__tab">数据</RouterLink>
    </nav>

    <!-- 子路由切换时只替换这里的组件，设置页外壳（标题、导航）不会重建 -->
    <RouterView />
  </div>
</template>

<style scoped>
.settings {
  display: grid;
  gap: 16px;
}

.page-head__title {
  margin: 0;
  font-size: 24px;
}

.page-head__hint {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 13px;
}

.settings__nav {
  display: flex;
  gap: 6px;
  padding: 4px;
  border-radius: 10px;
  background: var(--surface-2);
  width: fit-content;
}

.settings__tab {
  padding: 6px 14px;
  border-radius: 8px;
  color: var(--muted);
  font-size: 13px;
  text-decoration: none;
}

.settings__tab:hover {
  color: var(--text);
}

.settings__tab.router-link-active {
  background: var(--surface);
  color: var(--text);
  box-shadow: 0 1px 2px rgb(0 0 0 / 8%);
}
</style>
