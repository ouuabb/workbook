> 练习版的进度与任务在 `docs/stages.md`；本文件只给阅读顺序，`@impl` 已换成 `@todo`（留白）/ `@card`（讲解）。

# 阅读顺序 · Vue 3 API 调试台（练习版）

这个项目是一个「能真实发 HTTP 请求的 Postman 精简版」，同时把 Vue 3 的 79 个知识点
嵌进了代码。文件不是按字母排的，而是按**依赖方向**读：先读被依赖的，再读使用它的。
每读一个文件，先看文件顶部六项块注释，再顺着 `@card VUE3-x.y.z` 标记看已经实现的讲解；标着 `TODO … @todo` 的地方是留给你补的。

> 读源码之前先跑起来：`npm install` → `npm run dev`，边点页面边对照代码，比啃代码快。

## 专项阅读入口：Router 16 张 + Pinia 15 张

79 张核心卡之外，Vue Router 4 / Pinia 还有 31 张专项卡（`VUE3-11.1.1–11.6.3` 共 16 张、`VUE3-12.1.1–12.6.3` 共 15 张），正文在 `content/cards/router-pinia/cards/`，不并入 79 卡覆盖基线，也不改变本练习版的 51 个 `@todo`。

主线读到路由/状态层时，按 `docs/router-pinia-stages.md` 的 R1–R4 / P1–P4 同步阅读与改代码；专项阶段先完成主线对应阶段，再按专项文档验收。专项卡不单独占 79 卡覆盖基线，但要用「先读专项卡」写在阶段源码里。

## 第一层：先看骨架，知道项目长什么样

| 顺序 | 文件 | 先读它的理由 |
| --- | --- | --- |
| 1 | `package.json` | 钉死了 vue 3.5.13 / vue-router 4.5.0 / pinia 2.3.0 / mitt 3.0.1 / vite 5.4.11，先确认没有隐藏依赖 |
| 2 | `vite.config.js` | 只有 `@` 别名和 Vue 插件两件事，明白 `@/...` 指向 `src/` 才能读懂全部 import |
| 3 | `index.html` | 只有一个 `#app` 挂载点，说明 Vue 接管的是这个空 div |
| 4 | `docs/coverage.json` | 79 个编号 → 文件 → kind 与说明，是后面「按图索骥」的地图 |

## 第二层：入口与全局外观

| 顺序 | 文件 | 先读它的理由 |
| --- | --- | --- |
| 5 | `src/main.js` | 应用入口：createApp → use(pinia) → use(router) → mount，顺序错了直接报错 |
| 6 | `src/App.vue` | 根组件：应用壳 + RouterView + ToastHost；也是 provide('appMeta') 的源头 |
| 7 | `src/styles.css` | 全局变量与主题（`[data-theme]` / `[data-density]`），组件的 scoped 样式都依赖这些变量 |

## 第三层：工具与种子数据（无业务，先打地基）

| 顺序 | 文件 | 先读它的理由 |
| --- | --- | --- |
| 8 | `src/utils/id.js` | `uid()` 的生成方式决定所有集合/请求/历史的 id 形状 |
| 9 | `src/utils/format.js` | 时间、耗时、字节、状态码着色，页面里到处在调用 |
| 10 | `src/utils/storage.js` | localStorage 前缀、schema 版本、导入导出文件格式，持久化都走这里 |
| 11 | `src/data/seed.js` | 三个演示集合与环境变量，已知 demo / demo 两条固定 id 便于深链测试 |

## 第四层：状态（Pinia）

| 顺序 | 文件 | 先读它的理由 |
| --- | --- | --- |
| 12 | `src/stores/index.js` | 持久化插件：每次 mutation 后按注册的 key 写 localStorage，是 2.3.4 的落点 |
| 13 | `src/stores/collections.js` | 集合与请求的树形数据，所有页面 CRUD 都落到这里 |
| 14 | `src/stores/environments.js` | 环境列表、当前环境、`{{变量}}` 插值，发送请求前必读 |
| 15 | `src/stores/history.js` | 历史条目、过滤条件、统计，和 3.1.2/4.1.1 相关 |
| 16 | `src/stores/settings.js` | 主题/密度/超时/历史上限；watchEffect 改 data-theme 在这里 |

> 读 store 时注意：store 内部用 `reactive` / `ref` 混搭，**返回给页面的一律是 ref 或 computed**，
> 所以视图里统一 `storeToRefs` 或直接访问 `store.xxx`，不要解构数组/对象本身。

## 第五层：HTTP 与组合式函数

| 顺序 | 文件 | 先读它的理由 |
| --- | --- | --- |
| 17 | `src/api/http.js` | 纯函数层：拼 URL、替换变量、拼 query、组 headers、fetch + AbortController + 超时 |
| 18 | `src/composables/useToast.js` | 全局提示队列，组件和 composable 都能调用 |
| 19 | `src/composables/useRequestRunner.js` | 发送流程编排：loading / 取消 / 超时 / 写历史 / mitt 广播 |

## 第六层：组件（从最外层往里读）

| 顺序 | 文件 | 先读它的理由 |
| --- | --- | --- |
| 20 | `src/components/AppShell.vue` | 所有页面共享的布局：导航、页头时钟、生命周期成对清理 |
| 21 | `src/components/ToastHost.vue` | 1.1.x 的 setup 四张卡都在这里，先看它再理解其它组件 |
| 22 | `src/components/AppPanel.vue` | 通用面板：具名插槽 + 后备内容，页面大量复用 |
| 23 | `src/components/AppButton.vue` | 属性透传、组件命名、事件声明，交互组件的样板 |
| 24 | `src/components/AppInput.vue` | v-model 展开的关键文件，阅读时对照 7.1.x 四张卡 |
| 25 | `src/components/EmptyState.vue` | 最小插槽示例，读完再看页面里的空状态更容易 |
| 26 | `src/components/KeyValueEditor.vue` | 用 v-for + 受控 prop 实现「表格编辑器」，6.1.x 的 JSX 对照也有 |
| 27 | `src/components/RequestMethodBadge.vue` | 最短的组件，演示 computed 与对象映射 |
| 28 | `src/components/ResponsePanel.vue` | 响应展示：默认插槽实现 tab、defineExpose 的 ref 调用边界 |

## 第七层：页面（按导航顺序读）

| 顺序 | 文件 | 先读它的理由 |
| --- | --- | --- |
| 29 | `src/views/DashboardView.vue` | 工作台聚合了 ref/reactive/mitt/onMounted/函数式组件，是第一个页面 |
| 30 | `src/views/CollectionsView.vue` | 集合列表与新建，先看数据如何被 store 提供 |
| 31 | `src/views/CollectionDetailView.vue` | 编辑集合信息、请求列表、watch + immediate 同步草稿 |
| 32 | `src/views/RequestDetailView.vue` | 全项目最复杂的页面：发送、取消、历史、watch flush |
| 33 | `src/views/HistoryView.vue` | 过滤（3.1.2 已在 store）与重放，理解「历史只存摘要」的取舍 |
| 34 | `src/views/EnvironmentsView.vue` | 环境切换与变量编辑，watch activeId 切草稿 |
| 35 | `src/views/SettingsView.vue` | 设置父路由外壳，只有导航和子出口 |
| 36 | `src/views/SettingsGeneralView.vue` | 可写 computed 的 get/set 与 watchEffect |
| 37 | `src/views/SettingsDataView.vue` | 导入导出与重置，串起 storage + 四个 store 的 hydrate |
| 38 | `src/views/NotFoundView.vue` | 404 兜底路由，模板插值不会执行 HTML |

## 第八层：路由与校验

| 顺序 | 文件 | 先读它的理由 |
| --- | --- | --- |
| 39 | `src/router/index.js` | 路由表、懒加载、meta.title、全局守卫与 404 兜底 |
| 40 | `scripts/check-coverage.mjs` | 最后看：它按 `@todo` / `@card VUE3-x.y.z` 扫描全部源码，和 `docs/coverage.json` 交叉校验 79 张卡 |

## 编号 → 文件速查

| 文件 | 包含的编号 |
| --- | --- |
| `src/App.vue` | 1.2.1 1.2.2 7.4.1 7.4.2 10.2.1 |
| `src/components/AppButton.vue` | 1.2.3 7.1.1 7.1.5 7.3.5 |
| `src/components/AppInput.vue` | 7.1.2 7.1.3 7.1.4 7.2.2 |
| `src/components/AppPanel.vue` | 5.1.6 8.1.2 8.1.4 10.2.2 |
| `src/components/AppShell.vue` | 5.1.1 5.1.5 8.1.1 10.1.2 |
| `src/components/EmptyState.vue` | 7.3.3 7.3.4 |
| `src/components/KeyValueEditor.vue` | 6.1.1 6.1.2 6.1.5 7.2.1 7.3.1 |
| `src/components/RequestMethodBadge.vue` | 3.1.1 |
| `src/components/ResponsePanel.vue` | 5.1.3 6.1.4 7.3.2 8.1.3 |
| `src/components/ToastHost.vue` | 1.1.1 1.1.2 1.1.3 1.1.4 |
| `src/composables/useRequestRunner.js` | 2.2.6 4.1.8 4.2.1 4.2.3 5.1.4 9.1.1 9.1.2 |
| `src/composables/useToast.js` | 2.1.5 2.2.1 2.3.3 9.1.3 9.1.4 |
| `src/main.js` | 10.2.3 |
| `src/stores/collections.js` | 2.2.3 2.2.5 |
| `src/stores/history.js` | 2.3.1 3.1.2 4.1.1 |
| `src/stores/index.js` | 2.3.4 |
| `src/stores/settings.js` | 2.2.2 4.2.2 |
| `src/views/CollectionDetailView.vue` | 2.1.2 2.1.3 2.3.2 4.1.4 |
| `src/views/CollectionsView.vue` | 3.1.5 |
| `src/views/DashboardView.vue` | 2.1.1 2.2.4 5.1.2 7.4.3 |
| `src/views/EnvironmentsView.vue` | 4.1.3 7.2.3 |
| `src/views/HistoryView.vue` | 3.1.3 4.1.2 |
| `src/views/NotFoundView.vue` | 10.1.1 |
| `src/views/RequestDetailView.vue` | 2.1.4 4.1.5 4.1.6 4.1.7 4.1.8 6.1.3 7.4.4 |
| `src/views/SettingsGeneralView.vue` | 3.1.4 4.2.1 |

（同一编号出现在两个文件里时，以 `docs/coverage.json` 为准；例如 4.1.8 既在
`useRequestRunner.js` 的卸载清理里，也在 `RequestDetailView.vue` 的组件卸载里。）

## 三个「先别读」的坑

1. 不要从 `src/stores` 开始读业务逻辑——那是数据层，先看页面你会以为数据是页面自己管的。
2. 不要一次读完全部 `@card`——79 张卡是学习目录的顺序，不要求线性读，按需跳。
3. `src/views/RequestDetailView.vue` 函数最多，读之前先看 `docs/coverage.json` 里它的 7 条记录定位。
