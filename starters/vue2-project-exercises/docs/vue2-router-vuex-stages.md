# Vue 2 路由与 Vuex 专项阶段

本文件对应公开卡片系列 `VUE2-11.x` / `VUE2-12.x`，共 24 张，只覆盖 Vue Router 3 和 Vuex 3。
它不是新的项目结构；练习仍然复用现有十个主阶段的项目与页面，只是把路由和状态管理的专项验收单独拉出来。
本项目技术栈是 **Vue 2 + Vue Router 3 + Vuex 3**，不是 Vue 3 / Vue Router 4 / Pinia。

## 使用方式

这是代码专项练习。每个专项阶段都在 `src/practice/vue2-router-vuex/` 里改代码；对应卡片解释知识点。

- **专项阶段**：本文档里的一个小节，例如「阶段 1：Vue Router 3 安装与路由表」，表示练习顺序。
- **对应卡片**：每节标题下「对应卡片」一行，编号以 `VUE2-11` 或 `VUE2-12` 开头。
- **改哪些文件**：每节列出的文件，路径相对练习项目根目录。
- **TODO**：练习文件里的注释占位，标出要补的代码。

每一阶段：

1. 打开当前小节，读「目标」和「对应卡片」。
2. 按编号打开 zx 知识库阅读对应卡片，读完整后再改代码。
3. 打开「改哪些文件」里的文件，搜索 TODO，按阶段目标补全代码。
4. 按「验收」逐条检查。
5. 回到卡片底部的自测题，用自己的话回答后再进入下一阶段。


## 专项代码骨架

这两个文件是独立练习，不会被应用自动 import：

- `src/practice/vue2-router-vuex/router3.js`：6 个 Vue Router 3 填空
- `src/practice/vue2-router-vuex/vuex.js`：6 个 Vuex 填空 + 持久化扩展

这里的 TODO 不计入 69 张核心卡统计；写完后可以自己 import 到临时页面验证，或对照 `src/router/index.js`、`src/store/` 的完整实现。

## 阶段 1：Vue Router 3 安装与路由表

对应卡片：`VUE2-11.1.1`、`VUE2-11.1.2`、`VUE2-11.5.2`

目标：

- 看懂 `new VueRouter({ mode, routes })` 的每个配置项，`Vue.use(VueRouter)` 只执行一次。
- 能解释路由记录字段 `path`、`name`、`component`、`props`、`meta`、`children`、`beforeEnter`、`redirect`。
- 知道 Vue 2 只能用 Vue Router 3，不能用 Vue Router 4。
- 理解 `mode: 'history'` 的部署要求：服务器 fallback、`base` 与末尾 `*` 404 的关系。

改哪些文件：

- `src/practice/vue2-router-vuex/router3.js`（`createRouter`）
- 对照 `src/router/index.js`、`src/main.js`

验收：

- `createRouter(routes)` 返回 VueRouter 实例，`mode` 为 `history`，未知地址命中最后一条 `*`。
- 浏览器直接访问 `/definitely-not-found` 能显示 404，刷新任意子路径不出现空白页。
- 能指出路由表里哪个是动态段、哪个是嵌套路由；如果部署到子路径，知道要配 `base` 与 fallback。

## 阶段 2：动态路由、嵌套路由与传参

对应卡片：`VUE2-11.2.1`、`VUE2-11.2.2`、`VUE2-11.3.1`、`VUE2-11.3.2`、`VUE2-11.6.1`

目标：

- 用 `params` 表示资源身份，用 `query` 表示筛选和分页；从 `/collections/1` 切到 `/collections/2` 时页面数据跟着更新。
- 嵌套路由渲染在父组件的 `<router-view>` 里，理解命名视图与组件复用。
- 用命名路由 `router.push` / `router.replace` 做编程式导航，区分 `$router` 与 `$route`。
- 对照 `RouterLink` 的 `to`、`params`、`query` 写法；详情路由可选开 `props: true` 传参。

改哪些文件：

- `src/practice/vue2-router-vuex/router3.js`（`createRouteTable`、`readRouteParams`）
- 对照 `src/router/index.js`、`src/components/AppShell.vue`、`src/views/CollectionDetailView.vue`、`src/views/HistoryView.vue`

验收：

- `createRouteTable()` 至少包含 `/collections`、`/collections/:collectionId`、`/settings` 及 `/settings/general`、`/settings/data` 两个子路由，最后是 `*` 404；详情页组件使用懒加载。
- `readRouteParams({ params, query })` 返回 `{ collectionId, requestId }`，缺失字段返回空字符串而不是 `undefined`；不拼接 `location.pathname`。
- 详情页刷新后仍能拿到 id；修改 query 后组件里读到的 `$route.query` 同步变化；子路由不以 `/` 开头。

## 阶段 3：守卫、meta 与滚动

对应卡片：`VUE2-11.4.1`、`VUE2-11.4.2`、`VUE2-11.5.1`、`VUE2-11.6.2`、`VUE2-11.6.1`

目标：

- 用全局 `beforeEach` 做标题与通行检查，用 `beforeEnter` 做单路由数据检查，用 `beforeRouteLeave` 拦截未保存草稿。
- 掌握 `to` / `from` / `next` 的全部用法，以及 `to.fullPath` 在改道时的作用；所有分支都要终止。
- 用 `meta.title` 更新标题、`afterEach` 重置滚动并写 `data-route`，理解滚动与 `keep-alive` / 过渡的配合。
- 访问不存在的集合或请求时 `next({ name: 'not-found', query: { from: to.fullPath } })`，而不是渲染空页面。

改哪些文件：

- `src/practice/vue2-router-vuex/router3.js`（`requireCollection`、`requireRequest`、`installNavigationBehavior`）
- 对照 `src/router/index.js`、`src/views/RequestDetailView.vue`

验收：

- `requireCollection(store)` 用 `store.getters['collections/byId']` 检查集合；不存在时按约定改道 404，存在时 `next()`。
- `requireRequest(store)` 同时校验集合和请求；集合不存在或请求不存在都走 404，都存在才 `next()`。
- `installNavigationBehavior(router)` 安装 `beforeEach` 标题、`afterEach` 回顶与 `document.documentElement.dataset.route`、`scrollBehavior` 返回 `{ x: 0, y: 0 }`。
- 编辑后不保存直接离开会出现确认框；`next(false)` 能取消导航，`next('/collections')` 能改道。

## 阶段 4：Vuex state 与 getters

对应卡片：`VUE2-12.1.1`、`VUE2-12.1.2`、`VUE2-12.2.1`、`VUE2-12.2.2`、`VUE2-12.3.1`

目标：

- 把跨组件共享数据放进 Vuex，理解单向数据流、严格模式、开发环境与插件。
- 用 `mapState` 读 state，用 `mapGetters` 读派生状态，并能在命名空间模块里写映射。
- state 必须是函数返回的新对象；不在组件里直接改 `$store.state`。
- getter 只做派生，不写副作用。

改哪些文件：

- `src/practice/vue2-router-vuex/vuex.js`（`createStoreOptions`、`createCollectionsState`、`createCollectionGetters`）
- 对照 `src/store/index.js`、`src/store/modules/collections.js`、`src/views/DashboardView.vue`

验收：

- `createStoreOptions()` 返回没有创建全局单例的配置对象，并能说明 state/getters/mutations/actions/modules 各自职责。
- `createCollectionsState(seed)` 返回独立对象，包含 `list` 与 `loaded`，不直接引用 `seed`。
- `createCollectionGetters()` 提供 `all`、`byId`、`totalRequests`，不修改 state。
- 组件里没有 `this.$store.state.x = ...`；同一个派生逻辑用 getter 复用，而不是各写一份。

## 阶段 5：mutations、actions、modules 与持久化

对应卡片：`VUE2-12.3.2`、`VUE2-12.4.1`、`VUE2-12.4.2`、`VUE2-12.5.1`、`VUE2-12.5.2`、`VUE2-12.6.1`、`VUE2-12.6.2`

目标：

- mutation 只做同步 state 修改；action 负责异步、请求和跨模块编排；模块开启 `namespaced` 后调用带完整命名空间。
- 理解动态模块、`store.watch` / `subscribe` / `subscribeAction`，以及 `this.$store` 注入、组件外使用和持久化。
- 理解项目状态流：组件事件 → `dispatch` → action `commit` → mutation → 响应式更新 → 插件写 localStorage。

改哪些文件：

- `src/practice/vue2-router-vuex/vuex.js`（`createCollectionOperations`、`createCollectionsModule`、`explainStoreUsage`，以及持久化扩展 `createPersistPlugin`）
- 对照 `src/store/index.js`、`src/store/modules/*.js`、`src/store/plugins/persist.js`、`src/views/DashboardView.vue`、任意触发写操作的视图

验收：

- `createCollectionOperations()` 的 `ADD_COLLECTION(state, collection)` 只做同步赋值；`addCollection({ commit }, payload)` 生成 id、补默认字段后 `commit`，不返回可变引用。
- `createCollectionsModule()` 输出 `namespaced: true` 的模块；`mapActions` / `dispatch` 的模块前缀正确。
- `explainStoreUsage()` 同时给出 `mapState`/`mapGetters`/`mapActions` 与 `this.$store` 两类写法，且直接改 state 的示例被标为错误。
- 异步请求完成后只通过 `commit` 改 state；模块 state 是函数，不是共享对象；同一模块的持久化按 `vue2-console:<module>` 前缀读写。
- 扩展 `createPersistPlugin()` 用 `store.subscribe` 监听 mutation，返回取消订阅函数，localStorage 失败时不把异常抛到页面。

## 阶段 6：按技术栈验收

目标：

- 能区分 Vue 2 的 Vue Router 3 / Vuex 3 与 Vue 3 的 Vue Router 4 / Pinia。
- 能指出当前项目里哪些文件属于路由、哪些属于状态管理，并说清专项 24 张卡与核心 `VUE2-13` / `VUE2-14` 的分工。

验收：

- `npm run build` 通过。
- `npm run check:coverage` 仍然 69/69；专项 24 张卡不计入这 69 张。
- 随机抽 3 张卡片，能指出项目里的对应文件和“为什么这样写”。
- `src/practice/vue2-router-vuex/router3.js` 与 `vuex.js` 里不再有 `TODO` 占位，必要时用临时入口 import 验证过。
