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
/*

 * ── 阅读复盘：设置容器 ─────────────────────────────────────
 * 这是嵌套路由的父级：它只渲染标题、tab 导航和 <router-view>，
 * 不持有任何设置数据。容器保持“薄”，子页面才能独立演进。
 *
 * 【1】嵌套路由的匹配
 * /settings 重定向到 /settings/general；/settings/general 与
 * /settings/data 是 children。父组件里的 <router-view> 渲染子路由，
 * 子路由的 path 不带 /settings 前缀（相对路径）。
 *
 * 【2】tab 的 active 判断
 * 用 $route.name === 'settings-general' 而不是字符串前缀匹配；
 * 命名路由改名时只需改一处。也可以用 exact-active-class，
 * 但手写 :class 更直观。
 *
 * 【3】为什么用 router-link 而不是 @click="$router.push"
 * router-link 会渲染 <a>，支持 Ctrl+点击新标签页、右键复制地址、
 * 键盘焦点；@click 的 div 不具备这些。导航元素优先用链接。
 *
 * 【4】redirect 的位置
 * /settings 的 redirect 放在父路由，而不是在组件 created 里 push；
 * 这样直接访问 /settings 时不会先渲染空容器再跳转，也不会产生
 * 额外的历史记录。
 *
 * 【5】子路由切换时的状态
 * 切换 tab 会销毁/重建子组件；草稿会丢失。这是预期行为：
 * 设置页的草稿不值得跨 tab 保留，避免“在 A tab 改了没保存，
 * 切到 B 后忘了”的隐性状态。
 *
 * 【6】样式
 * tab 栏用 flex，active 用底部边框；窄屏允许横向滚动，
 * 不换行以免高度跳动。
 *
 * 【7】常见错误：children 的 path 写成绝对路径
 * 子路由 path 以 / 开头会被当成根路径，父级的 <router-view>
 * 不会渲染。写成 'general' / 'data' 才是相对父级。
 *
 * 【8】测试建议
 * 1）访问 /settings 应重定向到 /settings/general；
 * 2）点“数据管理”URL 应变为 /settings/data；
 * 3）刷新后仍停在当前 tab；
 * 4）直接访问 /settings/data 应正常渲染子页。
 *
 * 【9】与其它文件的关系
 * router/index.js 的 settings 路由块；两个子视图。
 * 阅读顺序：先看路由 children，再看本页 router-view。

 */

// @card VUE2-8.4 动态组件与 keep-alive
// Vue 2 对应写法：`<component :is="currentView">` 按变量切换组件；`is` 可以是组件名、组件选项对象或异步组件。
</script>
