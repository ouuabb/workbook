# Vue Router / Pinia 专项阶段练习

> 这两组卡片是独立专项，共 31 张（Router 16 张、Pinia 15 张），不并入现有 79 张 Vue3 核心卡，
> 也不改变 Vue3 两套项目原有的 79/79 覆盖基线（Vue2 两套仍为 69/69）。
> 卡片在 zx「Vue Router 与 Pinia 专项卡」容器内，编号见每节标题；本地正文在 `content/cards/router-pinia/cards/`。

## 使用方式

这是代码专项练习。每个专项阶段都在练习项目的 `src/` 里改代码；卡片负责解释知识点。

- **专项阶段**：本文档里的一个小节，例如「R1 · 路由表与动态路由」，表示练习顺序。
- **卡片**：每节标题下「卡片」一行，编号以 `VUE3-11` 或 `VUE3-12` 开头。
- **文件**：每节「文件」一行，路径相对练习项目根目录。

每一阶段：

1. 打开当前小节，读「目标」和「卡片」。
2. 按编号打开 zx 知识库阅读对应卡片，读完整后再改代码。
3. 打开「文件」列出的文件，按本阶段目标和验收点修改代码。
4. 保存代码，运行 `npm run build` 和 `npm run check:coverage`。
5. 卡住时对照 `starters/vue3-project` 的同名文件，检查自己的实现。

---

## Router 专项

### R1 · 路由表与动态路由

卡片：`VUE3-11.1.1`、`VUE3-11.1.2`、`VUE3-11.2.1`、`VUE3-11.2.2`、`VUE3-11.2.3`

文件：`src/router/index.js`（对照 `src/App.vue`、`src/views/SettingsView.vue`）

目标：

- 读懂路由记录字段 `path`、`name`、`component`、`props`、`meta`、`children`、`beforeEnter`、`redirect`。
- 确认集合详情、请求详情、settings 嵌套和 404 四种结构。
- 对照 `to.params`、`to.query`、`to.meta` 在动态路由与嵌套路由里的来源；理解父子 `meta` 浅合并与 `route.matched`。
- 理解命名视图 `components`、`<RouterView name>` 与 `<RouterView v-slot>` 的用途。
- 理解 `createWebHistory` 与 hash 模式的区别，以及 404 兜底路由必须放在数组最后。

验收：

- `/collections/demo` 能进入；`/collections/nope` 不会渲染空详情。
- `/settings` 重定向到 `/settings/general`。
- 未知路径显示 404，且 404 记录仍在路由表末尾。
- 能指出本项目的嵌套 `RouterView` 出口与 `App.vue` 的 `RouterView` 插槽写法。

### R2 · 编程式导航、RouterLink 与 props

卡片：`VUE3-11.3.1`、`VUE3-11.3.2`、`VUE3-11.6.1`、`VUE3-11.6.2`

文件：`src/views/CollectionsView.vue`、`src/views/RequestDetailView.vue`、`src/router/index.js`

目标：

- 新建集合后用命名路由 `router.push({ name, params })` 跳到详情。
- 删除请求后用 `router.replace` 回集合，不用 `push`。
- 对照 `RouterLink` 的命名路由、`params`、`query` 写法与 `useRoute()` 的读取方式。
- 读 `to.params`、`to.query`、`to.fullPath` 的区别，区分路径参数与查询参数。
- 选一个详情路由开 `props: true`，页面用 `defineProps` 接收（练习扩展；参考版仍用 `useRoute`）。

验收：

- 新建后地址栏是 `/collections/<id>`。
- 删除后浏览器后退不会回到已删除请求。
- 详情页不再通过 `useRoute` 读那个已改为 props 的参数。
- 刷新详情页或直接粘贴完整路径时，仍能取到同一个 `params` 与 `query`。

### R3 · 三层守卫

卡片：`VUE3-11.4.1`、`VUE3-11.4.2`、`VUE3-11.4.3`

文件：`src/router/index.js`、`src/views/RequestDetailView.vue`

目标：

- 全局 `beforeEach`：在阶段 1 的基础上保留标题与缺失数据改道，读取 `to.meta.title`、`to.params`，使用返回式守卫（不写 `next`）。
- 集合详情、请求详情使用路由级 `beforeEnter` 检查数据，对照 `to` / `from` / `next` 与 `to.fullPath` 改道。
- 请求详情使用 `onBeforeRouteLeave` 拦截未保存草稿，并区分 `onBeforeRouteUpdate` 与 `onBeforeRouteLeave` 的触发时机。

验收：

- 访问不存在的集合 / 请求会跳回并带 `missing`。
- 改草稿后点其它导航，会弹出确认。
- 保存或还原后再离开，不弹。
- 能说明 `to.fullPath` 与 `to.path` 在改道时的差别。

### R4 · afterEach、scroll 与 404

卡片：`VUE3-11.5.1`、`VUE3-11.5.2`、`VUE3-11.5.3`、`VUE3-11.6.3`

文件：`src/router/index.js`

目标：

- `afterEach` 读取 `to.name` / `to.fullPath`，写 `document.documentElement.dataset.route`。
- `scrollBehavior` 处理 `savedPosition`、`to.hash` 和默认回顶。
- 404 路由保持在数组最后。
- 了解 history 模式在服务器上的 fallback 配置与 `base` 的影响；区分路由记录 `redirect` 与守卫返回重定向，了解 `alias` 与导航失败回退的边界。

验收：

- 切换页面后 `<html data-route>` 变化。
- 前进/后退能恢复位置。
- 直接访问未知路径显示 404。
- 直接在浏览器刷新 `/history`，开发服务器返回 SPA 入口而不是 404。
- 能说明本项目为什么没有使用 `alias` / `onError` 等额外路由配置。

---

## Pinia 专项

### P1 · Setup Store 与 Options Store 对照

卡片：`VUE3-12.1.1`、`VUE3-12.1.2`、`VUE3-12.2.1`、`VUE3-12.2.2`、`VUE3-12.3.1`、`VUE3-12.3.2`

文件：

- Setup Store：`src/stores/collections.js`、`settings.js`
- Options Store：`src/stores/history.js`

目标：

- 说出两种写法的 state/getters/actions 分别对应什么，理解 Setup Store 里 `ref`/`computed`/函数与 `this` 的边界。
- 把 `history.js` 转成 Options Store，保留 entries、filters、filtered、stats、add、clear、resetFilters、hydrate。
- 对照 Options Store 原生 `$reset` 与 Setup Store 需要自写 `reset`（见 `settings.js`）的差异。
- 保持 79 张核心卡的 `@todo` / `@card` 编号不变。

验收：

- `npm run build` 通过。
- 历史页过滤、清空、重放不回归。
- 刷新后历史仍能从 localStorage 恢复。
- 能指出 history 转成 Options Store 后哪些逻辑变成了 getter/action。

### P2 · storeToRefs 与响应式边界

卡片：`VUE3-12.4.1`、`VUE3-12.4.2`、`VUE3-12.4.3`

文件：`src/views/HistoryView.vue`、任意使用 store 的页面

目标：

- 对 state/getters 使用 `storeToRefs`。
- 对 action 直接解构或调用，不需要 `storeToRefs`。
- 理解 getter 的缓存与 `this` 依赖，避免在 getter 里写副作用或直接改 state。
- 找出至少一处“解构丢响应式”的风险并改掉。

验收：

- 改筛选条件，列表即时更新。
- 清空历史后统计同步变 0。
- 刷新后状态仍正确。
- 能指出哪个值是 state/getter、哪个是 action，以及各自解构时是否需要 `storeToRefs`。

### P3 · $patch 与 $subscribe

卡片：`VUE3-12.5.1`、`VUE3-12.5.2`、`VUE3-12.5.3`

文件：`src/stores/history.js`、`src/stores/index.js`

目标：

- 用 `$patch` 实现 `clear`、`resetFilters`、`hydrate`。
- 在持久化插件中使用 `$subscribe(..., { detached: true })`。
- 区分 `$subscribe`（state 变化）与 `$onAction`（action 调用）的监听范围。
- 说明为什么不能用 `$patch(saved)` 恢复数组。

验收：

- 清空、重置筛选、导入恢复都工作。
- localStorage 出现 `vue3-console:history`。
- 刷新后数组没有残留尾巴。

### P4 · 跨 store 与插件边界

卡片：`VUE3-12.6.1`、`VUE3-12.6.2`、`VUE3-12.6.3`

文件：`src/App.vue`、`src/stores/index.js`、`src/stores/history.js`

目标：

- 在 App.vue 监听 `settings.historyLimit`，变化时调用 `history.trim(limit)`。
- 在 action 或组件里通过 `useSettingsStore()` 读取设置，理解跨 store 读取为什么不能放在模块顶层。
- 解释为什么这个 watch 不放在 Options Store 内部。
- 持久化插件只做横切，不写业务规则；插件安装只作用于当前 pinia 实例。

验收：

- 把历史上限从 50 改成 3，历史立即只剩 3 条。
- 刷新后仍为 3 条。
- 删除 localStorage 快照后回到种子数据。
- 恢复种子数据时，当前 pinia 实例上的插件仍正常写回。

---

## 提交前检查

```bash
npm run build
npm run check:coverage
npm run dev
```

再检查：

- `/collections/nope` 跳回列表。
- 修改请求草稿后离开会确认。
- 历史 store 是 Options Store，且 `$patch` 有实际使用。
- 79 张核心卡标记没有被新专项改动破坏。
