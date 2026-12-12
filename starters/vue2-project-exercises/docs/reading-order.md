# 阅读顺序

这份文档回答三个问题：**先读哪个文件、为什么是这个顺序、每张卡在哪里**。项目是参考版，所有代码都可运行，没有留给读者补全的空实现。

## 0. 先跑起来，再读代码

```bash
npm install
npm run dev -- --port 5177 --strictPort
```

按顺序点一遍：仪表盘 → 集合 → 集合详情 → 请求详情（点“发送”）→ 历史（重放）→ 环境变量（切换环境后回到请求详情再发）→ 设置（改主题、导出、导入）。先建立“页面在做什么”的直觉，再回头读实现。

## 1. 推荐路线（12 站）

### 第 1 站：入口与骨架

1. `index.html` —— 唯一的 HTML 入口，`<div id="app">` 与 `/src/main.js`。对应 VUE3-10.2.3。
2. `vite.config.js` —— `@vitejs/plugin-vue2`、`@` 别名、5177 端口；`replaceNodeEnv` 是受限环境的适配，可跳过。
3. `src/main.js` —— `Vue.use`、全局 filters、把 router/store 注入根实例。对应 VUE3-1.1.1～1.1.4。
4. `src/App.vue` —— 根组件用选项式 `provide()` 提供 `appMeta` 与 `themeState`，并给 `AppShell` 传主题 class。对应 VUE3-1.2.1～1.2.3、5.1.1、10.2.1。

### 第 2 站：外壳与导航

5. `src/components/AppShell.vue` —— 侧边栏、移动端抽屉、当前路由高亮、`data-app-shell` 钩子；`inject` 读取根组件提供的运行时信息。对应 VUE3-5.1.2、7.4.1、10.1.2。
6. `src/router/index.js` —— `mode: 'history'`、懒加载、嵌套设置路由、`beforeEach` / `afterEach`、`beforeEnter`、末尾 `*`。读的时候重点看“为什么通配必须最后”“为什么守卫里不能写 `this`”。

### 第 3 站：数据从哪来

7. `src/data/seed.js` —— 两个集合、四个请求、两个环境的初始形状；之后所有页面都围绕这份结构。
8. `src/utils/id.js`、`src/utils/format.js`、`src/utils/storage.js` —— 生成 id、格式化（时间/耗时/字节/状态）、带前缀的 localStorage 封装。VUE3-2.2.6 在 `storage.js`。
9. `src/store/plugins/persist.js` —— `store.subscribe` 监听 mutation，按模块写 `vue2-console:*`；初始化时先读回，读不到才用种子。
10. `src/store/modules/settings.js` → `environments.js` → `collections.js` → `history.js` —— 先读最简单的 settings，再读有激活态的环境，最后读集合与历史；注意每个模块都是 `namespaced: true`。
11. `src/store/index.js` —— `new Vuex.Store`、注册四个模块与 persist 插件、根级 getters。VUE3-2.3.2 / 2.3.3 在这里对照 `toRef` / `toRefs`。

### 第 4 站：请求是怎么发出去的

12. `src/api/http.js` —— 纯函数：变量表、`{{NAME}}` 替换、URL 拼接、查询串与 Headers 编码。
13. `src/mixins/requestRunner.js` —— `sendRequest` / `replayHistory` / `cancelRequest`：`AbortController`、超时、结果对象、写历史；VUE3-2.3.1、4.2.1～4.2.3、5.1.5 都在这里。
14. `src/views/RequestDetailView.vue` —— 本地草稿（`data` 里的 draft）→ 保存 → 发送；`watch` 路由参数、`$attrs` 透传、`updated` 后滚动。VUE3-4.1.1、4.1.6、7.4.4、8.1.3。
15. `src/components/ResponsePanel.vue` —— 展示最终 URL、状态、耗时、响应头与响应体；VUE3-3.1.2、5.1.3、6.1.5。

### 第 5 站：可复用 UI

16. `src/components/AppPanel.vue` —— props + 具名插槽（`title` 插槽回传 `fallback`/`desc`）+ `$attrs` + `tone`。VUE3-7.1.1、7.1.5、7.3.4、8.1.1、8.1.2。
17. `src/components/AppButton.vue` —— `inheritAttrs: false`、`$attrs`/`$listeners` 透传、`pressed` 事件、`loading`。VUE3-7.2.1、7.2.3、7.3.3、7.3.5。
18. `src/components/AppInput.vue` —— `value` / `input` 的默认 v-model、`props` 只读、`defineProps` / 类型声明对照。VUE3-6.1.4、7.1.2～7.1.4、7.3.1。
19. `src/components/KeyValueEditor.vue` —— `model: { prop: 'rows', event: 'change' }` 自定义 v-model 名，适合 Headers / Query / 环境变量三种表格。VUE3-2.2.3、7.2.2、7.3.2。
20. `src/components/ToastHost.vue` + `src/mixins/toastMixin.js` —— 事件总线 + mixin；`beforeDestroy` 里 `$off` 并清定时器。VUE3-5.1.4、7.4.3、9.1.1～9.1.4。
21. `src/components/EmptyState.vue`、`RequestMethodBadge.vue` —— 小展示组件，读 props 默认值与 scoped 样式。VUE3-8.1.4、10.2.2。

### 第 6 站：页面逐个读

22. `DashboardView.vue` —— 统计 getter、`provide/inject`、`$refs` 读子组件实例、模板插值。VUE3-2.1.3、2.2.4、3.1.1、6.1.3、7.4.2、10.1.1。
23. `CollectionsView.vue` —— 集合 CRUD；看 `mapActions` 与局部草稿如何配合。VUE3-2.2.5。
24. `CollectionDetailView.vue` —— 集合信息 + 请求列表 + 新建/删除请求；`created` 里按路由参数取数据。VUE3-5.1.6。
25. `RequestDetailView.vue` —— 最完整的一页：方法、URL、Headers、Query、Body、保存、发送、取消、超时、结果、历史。建议逐段对照 `requestRunner`。
26. `HistoryView.vue` —— 过滤（computed 链）、选中（本地 id）、重放（用快照重新发）、清空；VUE3-2.3.4、3.1.3。
27. `EnvironmentsView.vue` —— 环境 CRUD 与激活；两个 `$watch`：一个监听环境列表做 id 兜底，一个监听当前环境做深比较；`beforeDestroy` 里 `$watch` 返回的 unwatch。VUE3-3.1.5、4.1.2、4.1.8。
28. `SettingsView.vue` → `SettingsGeneralView.vue` → `SettingsDataView.vue` —— 嵌套路由容器、可写 computed（`timeoutModel`）、deep watch、`flush` 注释、导入导出、重置。VUE3-3.1.4、4.1.3～4.1.5、4.1.7、6.1.1、6.1.2。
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

## 4. 79 张卡按家族怎么读

| 家族 | 卡数 | 主要文件 | 阅读提示 |
| --- | --- | --- | --- |
| 1. setup / script setup | 7 | `src/main.js`、`src/App.vue` | Vue 3 的 `setup` 对应 Vue 2 的 `data`/`methods`/`created`；本项目故意不用 2.7 的组合式 API。 |
| 2. 响应式（ref/reactive/toRef） | 15 | `store/modules/*`、`views/*` | `data` 返回的对象由 Vue 递归 `defineProperty`；解构/整体替换会丢响应式，这一点与 Vue 3 相同。 |
| 3. computed | 5 | `Dashboard`、`ResponsePanel`、`History`、`SettingsGeneral`、`Environments` | 优先用 computed 派生，不要用 method 重复计算；可写 computed 用 `get`/`set`。 |
| 4. watch | 11 | `RequestDetail`、`SettingsGeneral`、`Environments`、`requestRunner` | Vue 2 的 `watch` 选项等价于 `watch` API；`immediate`、`deep`、`$watch` 返回值与 `unwatch` 都要看。 |
| 5. 生命周期 | 6 | `App`、`AppShell`、`ResponsePanel`、`ToastHost`、`requestRunner`、`CollectionDetail` | 组合式钩子对应 `mounted`/`updated`/`beforeDestroy`；清理副作用放在 `beforeDestroy`。 |
| 6. 模板 ref / expose | 5 | `Dashboard`、`SettingsData`、`ResponsePanel`、`AppInput` | Vue 2 用字符串 `ref` + `this.$refs`；`defineExpose` 在 Vue 2 不存在，组件实例默认全开放。 |
| 7. props / emits / v-model / attrs | 17 | `components/*`、`RequestDetail`、`Dashboard` | `value`/`input` 是默认 v-model；`model` 选项改 prop/event 名；`$attrs`/`$listeners` 分开。 |
| 8. 插槽 | 4 | `AppPanel`、`RequestDetail`、`EmptyState` | 默认插槽、具名插槽、作用域插槽（`title` 回传 `fallback`/`desc`）。 |
| 9. composables / hooks | 4 | `mixins/toastMixin.js` | Vue 3 的自定义 hook 对应 Vue 2 的 mixin；注意命名冲突与隐式依赖。 |
| 10. 工程化 | 5 | `main.js`、`filters/format.js`、`App.vue`、`AppShell`、`EmptyState`、`index.html` | 入口、全局过滤器、SFC 三块、scoped 样式、Vite 入口。 |

## 5. 文件 → 卡号速查

| 文件 | 卡号 |
| --- | --- |
| `src/main.js` | 1.1.1–1.1.4 |
| `src/App.vue` | 1.2.1–1.2.3、5.1.1、10.2.1 |
| `index.html`、`vite.config.js` | 10.2.3 |
| `src/components/AppShell.vue` | 5.1.2、7.4.1、10.1.2 |
| `src/components/AppPanel.vue` | 7.1.1、7.1.5、7.3.4、8.1.1、8.1.2 |
| `src/components/AppButton.vue` | 7.2.1、7.2.3、7.3.3、7.3.5 |
| `src/components/AppInput.vue` | 6.1.4、7.1.2–7.1.4、7.3.1 |
| `src/components/KeyValueEditor.vue` | 2.2.3、7.2.2、7.3.2 |
| `src/components/ResponsePanel.vue` | 3.1.2、5.1.3、6.1.5 |
| `src/components/ToastHost.vue` | 5.1.4、7.4.3 |
| `src/components/EmptyState.vue` | 8.1.4、10.2.2 |
| `src/mixins/requestRunner.js` | 2.3.1、4.2.1–4.2.3、5.1.5 |
| `src/mixins/toastMixin.js` | 9.1.1–9.1.4 |
| `src/filters/format.js` | 10.1.1 |
| `src/store/index.js` | 2.3.2、2.3.3 |
| `src/store/modules/settings.js` | 2.1.1、2.2.2 |
| `src/store/modules/environments.js` | 2.1.5 |
| `src/store/modules/collections.js` | 2.1.4、2.2.1 |
| `src/store/modules/history.js` | 2.1.2 |
| `src/utils/storage.js` | 2.2.6 |
| `src/views/DashboardView.vue` | 2.1.3、2.2.4、3.1.1、6.1.3、7.4.2、10.1.1 |
| `src/views/CollectionsView.vue` | 2.2.5 |
| `src/views/CollectionDetailView.vue` | 5.1.6 |
| `src/views/RequestDetailView.vue` | 4.1.1、4.1.6、7.4.4、8.1.3 |
| `src/views/HistoryView.vue` | 2.3.4、3.1.3 |
| `src/views/EnvironmentsView.vue` | 3.1.5、4.1.2、4.1.8 |
| `src/views/SettingsGeneralView.vue` | 3.1.4、4.1.3–4.1.5、4.1.7 |
| `src/views/SettingsDataView.vue` | 6.1.1、6.1.2 |

## 6. Vue 3 → Vue 2 对照速查

| Vue 3 写法 | 本项目（Vue 2 选项式） |
| --- | --- |
| `setup()` / `<script setup>` | `data()` + `methods` + `created` |
| `ref()` / `reactive()` | `data()` 返回对象的属性 |
| `computed(() => ...)` | `computed: { value() {} }` |
| `watch(source, cb, { immediate, deep })` | `watch: { source: { handler, immediate, deep } }` |
| `watchEffect(fn)` | `watch(fn, fn, { immediate: true })`（多依赖时手动列全） |
| `onMounted` / `onUpdated` / `onUnmounted` | `mounted` / `updated` / `beforeDestroy` |
| `provide()` / `inject()` | `provide()` / `inject` 选项，写法几乎一致 |
| `defineProps` / `defineEmits` | `props` 选项 / `emits` 选项 + `$emit` |
| `modelValue` + `update:modelValue` | `value` + `input`（默认）；`model: { prop, event }` 改名字 |
| `useXxx()` 自定义 hook | `mixins/` 里的 mixin |
| `mitt()` 事件总线 | `new Vue()` 实例 + `$on`/`$emit`/`$off` |
| Pinia | Vuex 3（`namespaced` 模块） |
| `createRouter` + 无 `*` | `new VueRouter` + 末尾 `path: '*'` |
| 模板里直接用函数 | `filters`（Vue 3 已移除） |

## 7. 读完后自测

1. 为什么 `HistoryView` 的筛选 chain 用 computed 而不是在 `methods` 里写 `filtered()`？
2. `RequestDetail` 的 `draft` 为什么不直接指向 store 里的 request 对象？
3. 环境变量从 `{{BASE_URL}}` 到最终 URL 经过哪几个函数？未定义变量为什么原样保留？
4. 发送失败时为什么返回 `status: 0` 而不是 throw？这对页面和历史记录有什么好处？
5. `AppButton` 为什么要 `inheritAttrs: false`？如果不关，`@click` 会被触发几次？
6. `beforeDestroy` 里少一个 `$off` 或 `clearTimeout` 会发生什么？热更新时如何观察？
7. `path: '*'` 放在路由表最前面会怎样？`beforeEnter` 与组件内 `created` 校验的体验差异是什么？

能答出 5 题以上，再去看 `docs/coverage.json` 里每个编号对应的注释，就能把“Vue 3 卡片”与“Vue 2 实现”一一对上。
