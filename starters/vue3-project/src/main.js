/**
 * 阶段 01-shell · 应用外壳与入口
 *
 * 【本文件在教什么】
 * 一个 Vue 3 应用是怎么“长”出来的：createApp 拿到根组件 → 依次装插件（Pinia、Router）
 * → mount 挂到 index.html 里的 #app。入口文件自己不画界面，它只决定“谁来提供全局能力”。
 *
 * 【API 最小用法】
 *   import { createApp } from 'vue'
 *   createApp(Root).use(plugin).mount('#app')
 *   - createApp(根组件)：创建应用实例，此时还没渲染。
 *   - use(插件)：安装插件，多次调用按顺序执行；Pinia、Router 都是这样装进去的。
 *   - mount(选择器)：渲染到 DOM，整个应用只调一次。
 *
 * 【在本项目的数据流】
 *   index.html 的 <div id="app"> → 本文件 → App.vue（外壳）
 *        ├─ pinia 实例：src/stages/08-settings/pinia.js（自己 createPinia 并挂了 localStorage 持久化插件）
 *        └─ router 实例：src/stages/09-router/index.js（路由表 + 三类守卫 + 页面标题）
 *   为什么这里 import 的不是 pinia 包默认导出的 createPinia：因为持久化插件要在创建时挂上去，
 *   所以 08-settings/pinia.js 里先 createPinia() 再 pinia.use(...)，这里直接用那个实例。
 *
 * 【常见错误】
 *   1. 先 use(router)、后 use(pinia)：路由守卫里调用 store 会抛
 *      “getActivePinia() was called but there was no active Pinia”，首次导航直接白屏。
 *   2. 漏掉 import './styles.css'：不报错，但整站没有样式——这种“静默失败”只能靠肉眼发现。
 *   3. 在 main.js 里写业务逻辑（发请求、算数据）：入口只做装配，逻辑放 store 或 composable。
 *   4. mount('#app') 和 index.html 的 id 对不上：界面空白，控制台报 “Failed to mount app”。
 *
 * 【阅读顺序】
 *   index.html → src/main.js（本文件）→ src/stages/01-shell/App.vue（外壳）
 *   → src/stages/09-router/index.js（导航去哪）→ src/stages/02-workbench/HomeView.vue（第一个真实页面）
 *
 * 【对应 zx 笔记】
 *   - [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
 *   - [Vue 3 的 script setup 是什么](https://cordis.234.wiki/notes/35b0bb0f-5351-4830-bf05-35612b542606)
 *   本阶段其余知识点（RouterLink / RouterView、provide / inject）见 README 与 App.vue 文件头。
 */

import { createApp } from 'vue'
// 自己创建的 pinia 实例（不是 pinia 包默认那个），因为 08-settings/pinia.js 在上面挂了持久化插件。
import { pinia } from './stages/08-settings/pinia.js'
// router 实例与整张路由表都在这一个文件里：createWebHistory、守卫、滚动、404。
import router from './stages/09-router/index.js'
// 根组件只负责外壳：顶部导航 + <RouterView /> + 全局 Toast。
import App from './stages/01-shell/App.vue'
// 全局样式（普通 CSS，不是 scoped）；删掉这行页面仍能跑，但会完全没有样式。
import './styles.css'

// 注意顺序：先安装 Pinia，再安装 Router。
// 路由守卫里会读取 store，如果反过来，首次导航时 active pinia 还不存在。
const app = createApp(App)
app.use(pinia)
app.use(router)
// mount 之后才会创建组件、执行 setup、渲染模板；在此之前访问组件里的模板 ref 都是 null。
app.mount('#app')
