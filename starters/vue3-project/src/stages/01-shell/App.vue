<script setup>
/**
 * 阶段 01-shell · 应用外壳与入口
 *
 * 【本文件在教什么】
 * 1. 一个“每个页面都共享”的外壳怎么写：固定导航 + 路由出口 + 全局反馈组件。
 * 2. provide / inject 的最小用法：App 把 Pinia 里的 settings store 提供出去，深层组件直接注入。
 * 3. RouterLink / RouterView 的分工：前者是“站内链接”，后者是“当前路由组件渲染到哪”。
 *
 * 【API 最小用法】
 *   provide('key', value)              // 祖先组件提供
 *   const v = inject('key', 默认值)     // 后代组件取用；没提供时拿到默认值，避免 undefined 崩溃
 *   <RouterLink to="/x">x</RouterLink> // 编译成 <a href="/x">，点击不会整页刷新
 *   <RouterView />                     // 当前路由匹配到的组件在这个“洞”里渲染
 *
 * 【在本项目的数据流】
 *   main.js 装好 pinia/router 后渲染 App
 *     ├─ useSettingsStore()：拿到设置 store（compact 紧凑模式、timeout 超时毫秒数）
 *     ├─ provide('appSettings', settings)：
 *     │    ResponsePanel.vue 用 inject 读 compact 决定响应头是否折叠；
 *     │    SettingsGeneralView.vue 也用 inject 读同一个对象，用来演示“注入到的是同一个 store”。
 *     ├─ <RouterView />：具体显示哪个页面由 09-router/index.js 的路由表决定。
 *     └─ <ToastHost />：订阅 mitt 的 'toast' 事件，任何页面 emit 后由这里统一弹提示（07-feedback）。
 *
 * 【常见错误】
 *   - inject 的键名必须一字不差（这里是字符串 'appSettings'）：拼错不报错，只会静默拿到 undefined。
 *   - provide 要在 setup 的同步阶段调用；放在 await 之后，子组件早就 inject 完了，提供无效。
 *   - 子组件里 `const { compact } = inject('appSettings')` 解构会丢响应式；
 *     正确做法是 `const settings = inject(...)`，或者 storeToRefs(settings)。
 *   - 导航写成 `<a href="/history">`：会整页刷新，Vue 应用重启，SPA 的意义就没了；用 RouterLink。
 *   - RouterLink 自带的 active 类名是 .router-link-active / .router-link-exact-active，
 *     想改高亮样式就改这两个类，不要自己再维护一个“当前页”状态。
 *
 * 【阅读顺序】
 *   main.js（应用怎么启动）→ 本文件（外壳长什么样）→ 09-router/index.js（能导航到哪）
 *   → 07-feedback/ToastHost.vue（底部提示）→ 02-workbench/HomeView.vue（第一个真实页面）
 *   想验证 provide/inject：先读本文件第 27 行，再跳到 02-workbench/ResponsePanel.vue 搜 inject。
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 *   - [Vue 3 的 script setup 是什么](https://cordis.234.wiki/notes/35b0bb0f-5351-4830-bf05-35612b542606)
 *   - [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
 */

import { provide } from 'vue'
// 这两个是路由提供的组件：RouterLink 负责跳转，RouterView 负责渲染出口。
import { RouterLink, RouterView } from 'vue-router'
// 全局提示宿主：全站只挂这一个实例，页面不要各自写 toast。
import ToastHost from '../07-feedback/ToastHost.vue'
// 设置 store 是 Options Store（state / getters / actions 三段式），这里只用到它的 state。
import { useSettingsStore } from '../08-settings/settings.js'

// useXxx() 必须在 setup 里调用，且要在 app.use(pinia) 之后；
// 在模块顶层（import 时）调用会报 “GetActivePinia was called with no active Pinia”。
const settings = useSettingsStore()

// provide / inject：App 把设置对象提供给整棵组件树。
// 子组件不需要逐层 props，就能读到全局设置。
// 注意：提供出去的是响应式 store 本身而不是副本，所以 compact 一变，注入方会自动重渲染。
provide('appSettings', settings)
</script>

<template>
  <!-- 固定顶栏：品牌链接 + 五个主入口。所有跳转都是站内 SPA 跳转。 -->
  <header class="site-header">
    <div class="site-header-inner">
      <!-- to="/" 与路由表里 path: '/' 的那条对应；点击后 RouterView 换成 HomeView。 -->
      <RouterLink class="brand" to="/">API 调试台</RouterLink>
      <nav class="nav" aria-label="主导航">
        <!-- 五个链接和 09-router/index.js 的一级路由一一对应；漏改一处就会出现 404 页。 -->
        <RouterLink to="/">工作台</RouterLink>
        <RouterLink to="/collections">集合</RouterLink>
        <RouterLink to="/history">历史</RouterLink>
        <RouterLink to="/environments">环境</RouterLink>
        <RouterLink to="/settings/general">设置</RouterLink>
      </nav>
    </div>
  </header>

  <!-- 路由出口：嵌套路由的父级（如 /settings）会在自己的组件里再放一个 RouterView。 -->
  <main class="container">
    <RouterView />
  </main>

  <footer class="site-footer">
    纯前端练习项目。请求直接发往公开 API；数据只保存在当前浏览器的 localStorage。
  </footer>

  <!-- 放在最后：它用 position 固定定位，DOM 顺序靠后保证层级盖住页面内容。 -->
  <ToastHost />
</template>
