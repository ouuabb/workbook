# 阅读顺序

这份文档回答三个问题：**先读哪个文件、为什么是这个顺序、每张卡在哪里**。当前项目是参考版，共 69 张 VUE2 知识卡，编号形如 `VUE2-1.1`；卡片正文在 `content/cards/vue2-core/cards/`，目录在 `content/cards/vue2-core/catalog.json`。

## 0. 先跑起来，再读代码

```bash
npm install
npm run dev -- --port 5177 --strictPort
```

按顺序点一遍：仪表盘 → 集合 → 集合详情 → 请求详情（点“发送”）→ 历史（重放）→ 环境变量（切换环境后回到请求详情再发）→ 设置（改主题、导出、导入）。先建立“页面在做什么”的直觉，再回头读实现。

## 1. 推荐路线（12 站）

### 第 1 站：入口与骨架

1. `index.html` —— 唯一的 HTML 入口，`<div id="app">` 与 `/src/main.js`。
2. `vite.config.js` —— `@vitejs/plugin-vue2`、`@` 别名、端口；`replaceNodeEnv` 是受限环境的适配，可跳过。
3. `src/main.js` —— `Vue.use`、全局 filters、把 router/store 注入根实例；Vue 2 没有 `createApp`。
4. `src/App.vue` —— 根组件用选项式 `provide()` 提供 `appMeta` 与 `themeState`，并给 `AppShell` 传主题 class。

### 第 2 站：外壳与导航

5. `src/components/AppShell.vue` —— 侧边栏、移动端抽屉、当前路由高亮、`data-app-shell` 钩子；`inject` 读取根组件提供的运行时信息。
6. `src/router/index.js` —— `mode: 'history'`、懒加载、嵌套设置路由、`beforeEach` / `afterEach`、`beforeEnter`、末尾 `*`。重点看“为什么通配必须最后”“为什么守卫里不能写 `this`”。

### 第 3 站：数据从哪来

7. `src/data/seed.js` —— 两个集合、四个请求、两个环境的初始形状；之后所有页面都围绕这份结构。
8. `src/utils/id.js`、`src/utils/format.js`、`src/utils/storage.js` —— 生成 id、格式化（时间/耗时/字节/状态）、带前缀的 localStorage 封装。
9. `src/store/plugins/persist.js` —— `store.subscribe` 监听 mutation，按模块写 `vue2-console:*`；初始化时先读回，读不到才用种子。
10. `src/store/modules/settings.js` → `environments.js` → `collections.js` → `history.js` —— 先读最简单的 settings，再读有激活态的环境，最后读集合与历史；每个模块都是 `namespaced: true`。
11. `src/store/index.js` —— `new Vuex.Store`、注册四个模块与 persist 插件、根级 getters；Vuex 3 的 state 本身就是响应式的，不需要 `toRef`。

### 第 4 站：请求是怎么发出去的

12. `src/api/http.js` —— 纯函数：变量表、`{{NAME}}` 替换、URL 拼接、查询串与 Headers 编码。
13. `src/mixins/requestRunner.js` —— `sendRequest` / `replayHistory` / `cancelRequest`：`AbortController`、超时、结果对象、写历史；请求 mixin 通过 `methods` 混入，不依赖组合式函数。
14. `src/views/RequestDetailView.vue` —— 本地草稿（`data` 里的 draft）→ 保存 → 发送；`watch` 路由参数、`$attrs` 透传、`updated` 后滚动。
15. `src/components/ResponsePanel.vue` —— 展示最终 URL、状态、耗时、响应头与响应体；props 只读，事件向上报。

### 第 5 站：可复用 UI

16. `src/components/AppPanel.vue` —— props + 具名插槽（`title` 插槽回传 `fallback`/`desc`）+ `$attrs` + `tone`。
17. `src/components/AppButton.vue` —— `inheritAttrs: false`、`$attrs`/`$listeners` 透传、`pressed` 事件、`loading`。
18. `src/components/AppInput.vue` —— `value` / `input` 的默认 v-model、`props` 只读、`model` 选项改 prop/event 名。Vue 2 没有 `defineProps`。
19. `src/components/KeyValueEditor.vue` —— `model: { prop: 'rows', event: 'change' }` 自定义 v-model 名，适合 Headers / Query / 环境变量三种表格。
20. `src/components/ToastHost.vue` + `src/mixins/toastMixin.js` —— 事件总线 + mixin；`beforeDestroy` 里 `$off` 并清定时器。
21. `src/components/EmptyState.vue`、`RequestMethodBadge.vue` —— 小展示组件，读 props 默认值与 scoped 样式。

### 第 6 站：页面逐个读

22. `DashboardView.vue` —— 统计 getter、`provide/inject`、`$refs` 读子组件实例、模板插值。
23. `CollectionsView.vue` —— 集合 CRUD；看 `mapActions` 与局部草稿如何配合。
24. `CollectionDetailView.vue` —— 集合信息 + 请求列表 + 新建/删除请求；`created` 里按路由参数取数据。
25. `RequestDetailView.vue` —— 最完整的一页：方法、URL、Headers、Query、Body、保存、发送、取消、超时、结果、历史。建议逐段对照 `requestRunner`。
26. `HistoryView.vue` —— 过滤（computed 链）、选中（本地 id）、重放（用快照重新发）、清空。
27. `EnvironmentsView.vue` —— 环境 CRUD 与激活；两个 `$watch`：一个监听环境列表做 id 兜底，一个监听当前环境做深比较；`beforeDestroy` 里调用 `$watch` 返回的 unwatch。
28. `SettingsView.vue` → `SettingsGeneralView.vue` → `SettingsDataView.vue` —— 嵌套路由容器、可写 computed（`timeoutModel`）、deep watch、导入导出、重置。
29. `NotFoundView.vue` —— `*` 路由与守卫重定向的落点，展示 `query.from` / `query.reason`。

## 2. 一次“发送”的完整链路

```
用户点“发送”
  RequestDetailView.send()
    └─ this.buildPayload()                       把 draft 转成纯数据
    └─ this.sendRequest(payload)                 mixins/requestRunner.js
         ├─ resolveUrl()                         api/http.js：baseUrl + url + {{变量}}
         ├─ buildQueryString() + buildHeaders()  只取 enabled 行
         ├─ new AbortController()
         ├─ fetch(url, { method, headers, body, signal })
         │    ├─ 超时：setTimeout 到点 abort('timeout')
         │    └─ 用户取消：cancelRequest() abort('cancel')
         ├─ 成功：status / headers / text / duration / size → result
         └─ 失败：status 0 + error 文案 → result（不 throw）
    └─ dispatch('history/record', { entry, limit })
    └─ this.lastResult = result                    ResponsePanel 重新渲染
```

理解这条链路后，`ResponsePanel` 的所有字段都能在 `requestRunner` 里找到来源；`History` 的记录就是同一条结果对象加上请求快照。

## 3. 状态写入与持久化

```
视图事件
  → dispatch('collections/...') / dispatch('settings/...')
    → action 里 commit mutation
      → Vuex 响应式更新（computed / mapState 重新求值）
      → persist 插件的 store.subscribe 收到 mutation
        → writeJSON('vue2-console:<module>', 对应 state)
```

刷新页面时，`src/store/plugins/persist.js` 先 `readJSON`；没有存档才使用 `seed.js`。所以“恢复种子数据”本质是清掉前缀键并重新 `replaceState`。

## 4. 69 张卡按家族怎么读

| 家族 | 卡号 | 读什么 |
| --- | --- | --- |

## 5. 按文件找卡

| 文件 | 卡号 |
| --- | --- |
| `src/App.vue` | VUE2-10.1、VUE2-4.10、VUE2-5.1、VUE2-7.4 |
| `src/components/AppButton.vue` | VUE2-1.6、VUE2-4.5、VUE2-4.6、VUE2-4.8 |
| `src/components/AppInput.vue` | VUE2-1.5、VUE2-1.7、VUE2-4.2、VUE2-4.6、VUE2-6.2 |
| `src/components/AppPanel.vue` | VUE2-4.1、VUE2-4.3、VUE2-4.7、VUE2-8.1、VUE2-8.2 |
| `src/components/AppShell.vue` | VUE2-1.2、VUE2-1.3、VUE2-13.1、VUE2-5.2、VUE2-7.3 |
| `src/components/EmptyState.vue` | VUE2-10.1、VUE2-8.1 |
| `src/components/KeyValueEditor.vue` | VUE2-2.3、VUE2-4.4、VUE2-4.5、VUE2-4.6 |
| `src/components/ResponsePanel.vue` | VUE2-3.2、VUE2-5.3、VUE2-5.7、VUE2-6.3 |
| `src/components/ToastHost.vue` | VUE2-5.4、VUE2-7.3、VUE2-8.5 |
| `src/filters/format.js` | VUE2-1.1、VUE2-9.3 |
| `src/main.js` | VUE2-10.1、VUE2-2.1、VUE2-5.1、VUE2-9.4 |
| `src/mixins/requestRunner.js` | VUE2-10.2、VUE2-10.3、VUE2-2.1、VUE2-3.6、VUE2-5.4、VUE2-5.5 |
| `src/mixins/toastMixin.js` | VUE2-9.1、VUE2-9.2 |
| `src/router/index.js` | VUE2-13.2、VUE2-13.4、VUE2-13.5、VUE2-13.6 |
| `src/store/index.js` | VUE2-14.1、VUE2-14.2、VUE2-14.3、VUE2-14.4、VUE2-14.5、VUE2-14.6 |
| `src/store/modules/collections.js` | VUE2-2.1 |
| `src/store/modules/environments.js` | VUE2-2.1 |
| `src/store/modules/history.js` | VUE2-2.1 |
| `src/store/modules/settings.js` | VUE2-2.1 |
| `src/utils/storage.js` | VUE2-2.4 |
| `src/views/CollectionDetailView.vue` | VUE2-5.4、VUE2-5.6 |
| `src/views/CollectionsView.vue` | VUE2-1.4、VUE2-2.2 |
| `src/views/DashboardView.vue` | VUE2-1.1、VUE2-2.1、VUE2-3.1、VUE2-6.2、VUE2-7.1 |
| `src/views/EnvironmentsView.vue` | VUE2-3.5、VUE2-3.6、VUE2-5.4 |
| `src/views/HistoryView.vue` | VUE2-13.3、VUE2-2.2、VUE2-3.1、VUE2-3.3 |
| `src/views/RequestDetailView.vue` | VUE2-3.6、VUE2-3.7、VUE2-4.9、VUE2-7.2、VUE2-8.3 |
| `src/views/SettingsDataView.vue` | VUE2-6.1 |
| `src/views/SettingsGeneralView.vue` | VUE2-3.10、VUE2-3.4、VUE2-3.6、VUE2-3.7、VUE2-3.8、VUE2-3.9 |
| `src/views/SettingsView.vue` | VUE2-8.4 |

> 每张卡的正文在 `content/cards/vue2-core/cards/<编号>-*.md`；在线容器为「Vue 2 核心知识卡」，索引卡号 `VUE2-0`。
