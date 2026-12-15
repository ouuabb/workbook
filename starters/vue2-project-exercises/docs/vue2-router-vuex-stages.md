# Vue 2 路由与 Vuex 专项阶段

本文件对应公开卡片系列 `VUE2-11.x` / `VUE2-12.x`，只覆盖 Vue Router 3 和 Vuex。
它不是新的项目结构；练习仍然在现有十个阶段里完成，只是把路由和状态管理的验收单独拉出来。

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

对应卡片：`VUE2-11.1.1`、`VUE2-11.6.1`

目标：

- 看懂 `new VueRouter({ mode, routes })` 的每个配置项。
- 能解释 `path`、`name`、`component`、`props`、`meta`、`children`、`beforeEnter`。
- 知道 Vue 2 不能用 Vue Router 4。

改哪些文件：

- `src/router/index.js`
- `src/main.js`

验收：

- 浏览器直接访问每个路由，页面能切换。
- 刷新任意子路径不出现空白页；如果使用 history 模式，服务器必须 fallback。
- 能指出路由表里哪个是动态段、哪个是嵌套路由。

## 阶段 2：动态路由、嵌套路由与传参

对应卡片：`VUE2-11.2.1`、`VUE2-11.6.1`

目标：

- 用 `params` 表示资源身份，用 `query` 表示筛选和分页。
- 从 `/collections/1` 切到 `/collections/2` 时，页面数据跟着更新。
- 嵌套路由渲染在父组件的 `<router-view>` 里。

改哪些文件：

- `src/router/index.js`
- `src/views/CollectionDetailView.vue`
- `src/views/HistoryView.vue`

验收：

- 详情页刷新后仍能拿到 id。
- 修改 query 后，组件里读到的 `$route.query` 同步变化。
- 子路由不以 `/` 开头。

## 阶段 3：三类守卫

对应卡片：`VUE2-11.4.1`、`VUE2-11.5.1`

目标：

- 用 `beforeEach` 做全局检查和标题。
- 用 `beforeEnter` 做单路由数据检查。
- 用 `beforeRouteLeave` 拦截未保存草稿。

改哪些文件：

- `src/router/index.js`
- `src/views/RequestDetailView.vue`

验收：

- 访问不存在的集合会回到集合列表，而不是渲染空页面。
- 编辑后不保存直接离开，浏览器出现确认框。
- `next(false)` 能取消导航；`next('/collections')` 能改道。

## 阶段 4：Vuex state 与 getters

对应卡片：`VUE2-12.1.1`、`VUE2-12.2.1`、`VUE2-12.3.1`

目标：

- 把跨组件共享数据放进 Vuex。
- 用 `mapState` 读 state，用 `mapGetters` 读派生状态。
- 不在组件里直接改 `$store.state`。

改哪些文件：

- `src/store/modules/collections.js`
- `src/store/modules/history.js`
- `src/views/DashboardView.vue`

验收：

- 组件里没有 `this.$store.state.x = ...`。
- getter 只做派生，不写副作用。
- 同一个派生逻辑在两个组件里复用，而不是各写一份。

## 阶段 5：mutations、actions 与 modules

对应卡片：`VUE2-12.4.1`、`VUE2-12.5.1`、`VUE2-12.6.1`

目标：

- mutation 只做同步 state 修改。
- action 负责异步、请求和跨模块编排。
- 模块开启 `namespaced` 后，调用带完整命名空间。

改哪些文件：

- `src/store/index.js`
- `src/store/modules/*.js`
- 任意触发写操作的视图

验收：

- 异步请求完成后只通过 `commit` 改 state。
- `mapActions` / `dispatch` 的模块前缀正确。
- 模块 state 是函数，不是共享对象。

## 阶段 6：按技术栈验收

目标：

- 能区分 Vue 2 的 Vue Router 3 / Vuex 与 Vue 3 的 Vue Router 4 / Pinia。
- 能指出当前项目里哪些文件属于路由，哪些属于状态管理。

验收：

- `npm run build` 通过。
- `npm run check:coverage` 仍然 79/79。
- 随机抽 3 张卡片，能指出项目里的对应文件和“为什么这样写”。
