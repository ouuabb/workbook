# Vue Router / Pinia 专项阶段练习

> 这两组卡片是独立专项，不并入现有 79 张 Vue3 核心卡，也不改变四套项目原有的 79/79 覆盖基线。
> 卡片在 zx「Vue Router 与 Pinia 专项卡」容器内，编号见每节标题。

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

卡片：`VUE3-11.1.1`、`VUE3-11.2.1`

文件：`src/router/index.js`

目标：

- 读懂 `path`、`name`、`component`、`meta`、`children`、`beforeEnter`。
- 确认集合详情、请求详情、settings 嵌套和 404 四种结构。

验收：

- `/collections/demo` 能进入；`/collections/nope` 不会渲染空详情。
- `/settings` 重定向到 `/settings/general`。
- 未知路径显示 404。

### R2 · 编程式导航与 props

卡片：`VUE3-11.3.1`、`VUE3-11.6.1`

文件：`src/views/CollectionsView.vue`、`src/views/RequestDetailView.vue`、`src/router/index.js`

目标：

- 新建集合后用命名路由跳到详情。
- 删除请求后用 `router.replace` 回集合，不用 `push`。
- 选一个详情路由开 `props: true`，页面用 `defineProps` 接收。

验收：

- 新建后地址栏是 `/collections/<id>`。
- 删除后浏览器后退不会回到已删除请求。
- 详情页不再通过 `useRoute` 读那个已改为 props 的参数。

### R3 · 三层守卫

卡片：`VUE3-11.4.1`

文件：`src/router/index.js`、`src/views/RequestDetailView.vue`

目标：

- 全局 `beforeEach`：只做标题。
- 集合详情、请求详情使用路由级 `beforeEnter` 检查数据。
- 请求详情使用 `onBeforeRouteLeave` 拦截未保存草稿。

验收：

- 访问不存在的集合 / 请求会跳回并带 `missing`。
- 改草稿后点其它导航，会弹出确认。
- 保存或还原后再离开，不弹。

### R4 · afterEach、scroll 与 404

卡片：`VUE3-11.5.1`

文件：`src/router/index.js`

目标：

- `afterEach` 写 `document.documentElement.dataset.route`。
- `scrollBehavior` 处理 savedPosition、hash 和默认回顶。
- 404 路由保持在数组最后。

验收：

- 切换页面后 `<html data-route>` 变化。
- 前进/后退能恢复位置。
- 直接访问未知路径显示 404。

---

## Pinia 专项

### P1 · Setup Store 与 Options Store 对照

卡片：`VUE3-12.1.1`、`VUE3-12.2.1`、`VUE3-12.3.1`

文件：

- Setup Store：`src/stores/collections.js`、`settings.js`
- Options Store：`src/stores/history.js`

目标：

- 说出两种写法的 state/getters/actions 分别对应什么。
- 把 `history.js` 转成 Options Store，保留 entries、filters、filtered、stats、add、clear、resetFilters、hydrate。
- 保持 79 张核心卡的 `@todo` / `@card` 编号不变。

验收：

- `npm run build` 通过。
- 历史页过滤、清空、重放不回归。
- 刷新后历史仍能从 localStorage 恢复。

### P2 · storeToRefs 与响应式边界

卡片：`VUE3-12.4.1`

文件：`src/views/HistoryView.vue`、任意使用 store 的页面

目标：

- 对 state/getters 使用 `storeToRefs`。
- 对 action 直接解构或调用，不需要 `storeToRefs`。
- 找出至少一处“解构丢响应式”的风险并改掉。

验收：

- 改筛选条件，列表即时更新。
- 清空历史后统计同步变 0。
- 刷新后状态仍正确。

### P3 · $patch 与 $subscribe

卡片：`VUE3-12.5.1`

文件：`src/stores/history.js`、`src/stores/index.js`

目标：

- 用 `$patch` 实现 `clear`、`resetFilters`、`hydrate`。
- 在持久化插件中使用 `$subscribe(..., { detached: true })`。
- 说明为什么不能用 `$patch(saved)` 恢复数组。

验收：

- 清空、重置筛选、导入恢复都工作。
- localStorage 出现 `vue3-console:history`。
- 刷新后数组没有残留尾巴。

### P4 · 跨 store 与插件边界

卡片：`VUE3-12.6.1`

文件：`src/App.vue`、`src/stores/index.js`、`src/stores/history.js`

目标：

- 在 App.vue 监听 `settings.historyLimit`，变化时调用 `history.trim(limit)`。
- 解释为什么这个 watch 不放在 Options Store 内部。
- 持久化插件只做横切，不写业务规则。

验收：

- 把历史上限从 50 改成 3，历史立即只剩 3 条。
- 刷新后仍为 3 条。
- 删除 localStorage 快照后回到种子数据。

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
