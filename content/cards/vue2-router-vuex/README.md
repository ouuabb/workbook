# Vue 2 路由与 Vuex 专项卡

这是 Vue 2 技术栈的专项卡系列，从 Vue 3 的 `router-pinia` 系列中独立出来，避免把 Vue Router 3 / Vuex 3 和 Vue Router 4 / Pinia 混在一张卡里。共 24 张：

- Vue Router 3：12 张（`VUE2-11.1.1`–`11.6.2`）
- Vuex 3：12 张（`VUE2-12.1.1`–`12.6.2`）

- 旧容器与旧索引已停用；新容器与实际索引的 rid 以 `catalog.json` 为准，线上同步状态以线上实际为准。
- 本地正文与线上保持同构：`cards/` 保存完整正文，`catalog.json`、`rids.json`、`index.md` 与 Vue3 的 `router-pinia` 系列同构。
- 本系列不并入 69 张 Vue 2 核心卡（核心卡为 `VUE2-13` / `VUE2-14`），也不进入练习版的 45 个 `@todo` 与 69/69 覆盖基线。

## Vue Router 3（12 张）

| 编号 | 标题 | 项目落点 |
| --- | --- | --- |
| VUE2-11.1.1 | Vue Router 3 安装与路由表 | `src/router/index.js` |
| VUE2-11.1.2 | Vue Router 3 路由记录字段全解 | `src/router/index.js` |
| VUE2-11.2.1 | 动态路由与嵌套路由 | `src/router/index.js` |
| VUE2-11.2.2 | 命名视图、嵌套 RouterView 与组件复用 | `src/router/index.js`、`src/App.vue` |
| VUE2-11.3.1 | 编程式导航与命名路由 | `src/views/HistoryView.vue` |
| VUE2-11.3.2 | RouterLink 与 $router/$route 对象 | `src/components/AppShell.vue` |
| VUE2-11.4.1 | 三类守卫 | `src/router/index.js` |
| VUE2-11.4.2 | 守卫参数 to/from/next 全解 | `src/router/index.js` |
| VUE2-11.5.1 | mode、meta、scroll 与 404 | `src/router/index.js` |
| VUE2-11.5.2 | history 模式部署、base、404、addRoutes 与动态路由 | `src/router/index.js`、`vite.config.js` |
| VUE2-11.6.1 | 传参 params、query 与 props | `src/views/CollectionDetailView.vue` |
| VUE2-11.6.2 | scrollBehavior 细节与 keep-alive/过渡下的滚动问题 | `src/router/index.js` |

## Vuex 3（12 张）

| 编号 | 标题 | 项目落点 |
| --- | --- | --- |
| VUE2-12.1.1 | Vuex 是什么 | `src/store/index.js` |
| VUE2-12.1.2 | Vuex 单向数据流、严格模式、开发环境与插件 | `src/store/index.js`、`src/main.js` |
| VUE2-12.2.1 | state 与 mapState | `src/store/index.js`、`src/store/modules/` |
| VUE2-12.2.2 | mapState/mapGetters/mapMutations/mapActions 与命名空间写法 | `src/store/modules/`、`src/views/` |
| VUE2-12.3.1 | getters 与派生状态 | `src/store/modules/collections.js` |
| VUE2-12.3.2 | modules、namespaced 与动态模块 | `src/store/index.js` |
| VUE2-12.4.1 | mutations 与 actions | `src/store/modules/` |
| VUE2-12.4.2 | getters 传参、依赖与缓存；store.watch/subscribe/subscribeAction | `src/store/index.js` |
| VUE2-12.5.1 | modules 与 namespaced | `src/store/index.js` |
| VUE2-12.5.2 | store 与 Vue 实例配合、this.$store、store 注入、组件外使用与持久化 | `src/store/index.js`、`src/store/plugins/persist.js`、`src/main.js` |
| VUE2-12.6.1 | 组件里怎么用 Vuex | `src/views/DashboardView.vue` |
| VUE2-12.6.2 | 项目状态流 | `src/store/index.js`、`src/store/plugins/persist.js` |

## 练习

练习说明见 `starters/vue2-project-exercises/docs/vue2-router-vuex-stages.md`。专项卡不进入 69 张 VUE2 主卡覆盖基线。
