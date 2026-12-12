<template>
  <div class="stack">
    <div class="page-head">
      <div>
        <h2 class="page-title">设置</h2>
        <p class="page-subtitle">这里放全局偏好与数据管理；子页面通过嵌套路由渲染在下方。</p>
      </div>
    </div>

    <!-- 二级导航：active-class 由 router-link 自动加到当前路由对应的链接上。
         “通用”与“数据”是 settings 的子路由，切换时父组件不销毁，只替换 <router-view> 的内容。 -->
    <nav class="tabs">
      <router-link class="tab" active-class="active" :to="{ name: 'settings-general' }">通用</router-link>
      <router-link class="tab" active-class="active" :to="{ name: 'settings-data' }">数据</router-link>
    </nav>

    <router-view />
  </div>
</template>

<script>
/*
 * 本文件教什么：
 *   嵌套路由的父级容器：只负责标题、页签导航与 <router-view /> 出口。
 * API / 语法最小用法：
 *   <router-link :to="{ name: 'settings-general' }" active-class="active">
 *   <router-view />
 * 在数据流里起什么作用：
 *   它是 /settings 的布局层；具体设置项由 SettingsGeneralView / SettingsDataView 渲染。
 *   父级不持有子页面状态，所以切换页签不会丢失 store 数据，但会销毁子页面本地草稿。
 * 常见错误：
 *   1. 在父级用 v-if 判断当前页签再手写两个组件：URL 与视图不同步，刷新后回到默认页；
 *   2. 忘记 redirect：访问 /settings 时没有任何子路由匹配，出现空白；
 *   3. 用普通 <a href>：会整页刷新，Vue Router 的 history 状态丢失。
 * 相关文件：
 *   src/router/index.js、src/views/SettingsGeneralView.vue、src/views/SettingsDataView.vue。
 * 阅读顺序：
 *   src/views/SettingsGeneralView.vue → 本文件 → src/views/SettingsDataView.vue。
 */
export default {
  name: 'SettingsView'
}
</script>
