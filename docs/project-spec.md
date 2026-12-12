# API 调试台四套教学项目 · 共享规格

本文件是四个独立项目（vue3 参考版、vue3 练习版、vue2 参考版、vue2 练习版）的唯一事实来源。
四个目录各自独立安装、构建、启动，互不引用，不共享 node_modules。

## 0. 总则

- 场景：纯前端「API 调试台」。不登录、不接业务后台、无后端代码。
- 技术栈固定：
  - vue3 参考版：Vue 3.5 + 组合式 API + Vue Router 4 + Pinia + Vite 5。
  - vue3 练习版：同栈，骨架相同，核心实现留 TODO。
  - vue2 参考版：Vue 2.7 + 选项式 API + Vue Router 3 + Vuex 3 + Vite 5（@vitejs/plugin-vue2）。
  - vue2 练习版：同栈，骨架相同，核心实现留 TODO。
- 不用 TypeScript、不用 UI 组件库、不用 CSS 框架、不用 axios（用原生 fetch 以便讲清 AbortController 与超时）。
- 页面极简、多页面；不要把功能堆在一个页面。
- 不提交 git；不修改本仓库其他目录；不碰 zx 线上数据。
- 每个项目必须能 `npm install`、`npm run build`、`npm run dev`，路由直达可用。

## 1. 领域模型与数据流

所有数据保存在前端：

```
Collection { id, name, description, baseUrl, color, requests: Request[] }
Request    { id, name, method, url, headers: KV[], params: KV[], body, bodyType }
KV         { id, key, value, enabled }
HistoryEntry { id, requestId, requestName, method, url, status, ok, durationMs, at }
Environment { id, name, active, variables: KV[] }
Settings   { theme: 'light'|'dark', density: 'comfortable'|'compact', timeoutMs, historyLimit }
SendResult  { ok, status, statusText, durationMs, size, headers: KV[], body: string, error? }
```

- `method` 只有 GET/POST/PUT/PATCH/DELETE。
- `bodyType` 只有 `json` / `text` / `none`。
- URL 解析顺序：请求 `url` 是绝对地址就直接用；否则拼 `collection.baseUrl`；再替换 `{{变量名}}` 为当前激活环境变量。
- 发送流程：拼 URL → 过滤 enabled 的 query/headers → AbortController + timeoutMs → fetch → 读 `content-type` 决定文本/JSON → 记录 duration/size → 写入 history（超过 historyLimit 截断）→ 返回 SendResult。
- 网络失败（断网、CORS、超时）不抛到页面：返回 `{ ok:false, status:0, error }`，由 UI 展示。
- 种子数据（四个项目保持一致）：
  - 集合「公开 API 练习」，baseUrl `https://httpbin.org`，请求：`GET /get`（名称 回显查询参数）、`POST /post`（JSON body `{"hello":"vue"}`）、`GET /status/404`（名称 观察错误响应）。
  - 集合「本地与变量」，baseUrl `{{BASE_URL}}`，请求：`GET /anything`。
  - 环境「httpbin」：`BASE_URL=https://httpbin.org`，激活；环境「本地」：`BASE_URL=http://127.0.0.1:8787`。
  - 设置默认：light、comfortable、10000ms、50 条。
- 持久化：
  - vue3：Pinia 插件 `src/stores/index.js` 里实现，每个 store 的 `$subscribe` 写入 `localStorage`，key 前缀 `vue3-console:`。
  - vue2：Vuex 插件 `src/store/plugins/persist.js`，`store.subscribe` 写入 `localStorage`，key 前缀 `vue2-console:`。
  - 首次启动无本地数据时用种子；「设置 → 数据」可导出/导入/重置。

## 2. 路由与页面（四套一致）

| 路径 | 页面 | 职责 |
| --- | --- | --- |
| `/` | DashboardView 工作台 | 统计卡片、最近 5 条历史、快速发送表单 |
| `/collections` | CollectionsView 集合列表 | 集合卡片列表、新建集合表单、删除 |
| `/collections/:collectionId` | CollectionDetailView 集合详情 | 集合信息、请求列表、新增请求、入口跳转 |
| `/collections/:collectionId/requests/:requestId` | RequestDetailView 请求详情 | 编辑 method/url/params/headers/body、发送、响应面板 |
| `/history` | HistoryView 历史 | 列表、按方法/关键字过滤、重放、清空 |
| `/environments` | EnvironmentsView 环境变量 | 环境切换、变量编辑、新增/删除环境 |
| `/settings` | SettingsView 设置 | 子路由容器（redirect `/settings/general`） |
| `/settings/general` | SettingsGeneralView 通用设置 | 主题、密度、超时、历史上限 |
| `/settings/data` | SettingsDataView 数据设置 | 导出、导入、重置 |
| `/:pathMatch(.*)*`（vue2 用 `*`） | NotFoundView 404 | 返回入口 |

- 详情页必须做「集合/请求不存在」守卫：不存在时跳 404 或回列表并提示，不能白屏。
- 每个路由 `meta.title`，全局 `beforeEach` 设置 `document.title`；vue3 用 `afterEach` + `scrollBehavior`，vue2 用 `afterEach`。
- 设置页必须是嵌套路由（父级 `<router-view>`），练习版同样保留。
- 至少一处懒加载路由（详情页），vue2 用 `() => import(...)`。

## 3. 文件树（vue3 两个项目）

```
vue3-project/                      # 或 vue3-project-exercises
  package.json  vite.config.js  index.html  README.md
  docs/reading-order.md  docs/coverage.json  docs/stages.md(仅练习版)
  src/main.js  src/App.vue  src/styles.css
  src/router/index.js
  src/api/http.js
  src/data/seed.js
  src/utils/{id,format,storage}.js
  src/stores/{index,collections,history,environments,settings}.js
  src/composables/useRequestRunner.js
  src/composables/useToast.js
  src/components/{AppShell,AppPanel,AppButton,AppInput,KeyValueEditor,RequestMethodBadge,ResponsePanel,ToastHost,EmptyState}.vue
  src/views/{Dashboard,Collections,CollectionDetail,RequestDetail,History,Environments,Settings,SettingsGeneral,SettingsData,NotFound}View.vue
  scripts/check-coverage.mjs       # 扫描 @card 标记，缺卡即非 0 退出
```

## 4. 文件树（vue2 两个项目）

```
vue2-project/                      # 或 vue2-project-exercises
  package.json  vite.config.js  index.html  README.md
  docs/reading-order.md  docs/coverage.json  docs/stages.md(仅练习版)
  src/main.js  src/App.vue  src/styles.css
  src/router/index.js
  src/api/http.js
  src/data/seed.js
  src/utils/{id,format,storage}.js
  src/store/index.js
  src/store/modules/{collections,history,environments,settings}.js
  src/store/plugins/persist.js
  src/mixins/{requestRunner,toastMixin}.js
  src/filters/format.js
  src/components/{AppShell,AppPanel,AppButton,AppInput,KeyValueEditor,RequestMethodBadge,ResponsePanel,ToastHost,EmptyState}.vue
  src/views/{Dashboard,Collections,CollectionDetail,RequestDetail,History,Environments,Settings,SettingsGeneral,SettingsData,NotFound}View.vue
  scripts/check-coverage.mjs
```

## 5. 覆盖标记（机器可读，必须严格遵守）

在源码注释里写标记，供覆盖脚本扫描。HTML/Vue 模板用 `<!-- ... -->`，JS/`<script>` 用 `//`。

- `@card VUE3-2.1`：仅注释引用该卡知识点（referenced）
- `@demo VUE3-2.1`：有可运行演示/种子数据体现（demonstrated）
- `@impl VUE3-2.1`：该卡知识点有真实实现（implemented）
- `@todo VUE3-2.1`：练习版 TODO，对应一个练习任务（exercised，只允许出现在练习版）

规则：
1. 标记后必须跟一句「这里实现了/引用了什么」，不能只有编号。
2. 同一文件同一编号只写一次，就近放在对应代码上方。
3. 四个项目都必须覆盖各自的卡片目录：Vue3 项目覆盖 `content/cards/catalog.json` 的 79 个编号，Vue2 项目覆盖 `content/cards/vue2-core/catalog.json` 的 69 个编号，缺一即验收失败。
4. 参考版以 `@impl` 为主；Vue3 专属语法（ref、script setup、defineProps、defineEmits、v-model 展开等）在 Vue2 项目里只能用 `@card` 并写明「Vue 2 对应写法」；框架无关概念（props、插槽、生命周期阶段、SFC 三块、模板插值等）在 Vue2 里可用 `@impl`。
5. 练习版核心卡用 `@todo`（建议 45–55 张），其余用 `@card`；每个 `@todo` 必须能在 `docs/stages.md` 找到所属阶段。
6. 每个项目写 `docs/coverage.json`：
   ```json
   { "project": "vue3-project", "cards": { "VUE3-2.1": [{ "file": "src/stores/settings.js", "kind": "impl", "note": "..." }] } }
   ```
   `kind` ∈ `impl|demo|todo|card`。

## 6. 注释标准（参考版硬要求：注释不少于代码）

每个文件顶部必须有块注释，含六项：

```
本文件教什么：
API / 语法最小用法：
在数据流里起什么作用：
常见错误：
相关文件：
阅读顺序：
```

- 每个导出函数/组件/关键分支上方写「为什么这样做」，不要复述代码。
- 参考版注释行数 ≥ 代码行数（脚本按非空行统计，注释行含 `//`、`/*`、`*`、`<!--`）。
- 文件内用 `@impl` 标记把知识点与代码绑定。
- 练习版：保留文件头注释（说明本文件目标），把实现体换成 TODO 块：

```
// TODO [阶段 3 · 状态] @todo VUE3-2.10
// 目标：解构 store 后仍保持响应式
// 输入：useCollectionsStore() 的 state
// 输出：模板里可直接使用 collection、requests
// 验收：新增请求后列表无需刷新立即更新
```

练习版允许保留纯展示、样式、类型形状；凡是 TODO 处必须给出可编译的占位实现（空数组/空函数/提示文案），保证 `npm run build` 通过、页面能打开。

## 7. 练习版阶段（docs/stages.md 必须写全）

1. 阶段 1 骨架与路由：应用壳、路由表、404、标题守卫。
2. 阶段 2 状态与持久化：store 模块、种子数据、持久化插件。
3. 阶段 3 集合 CRUD：列表、新建、详情、删除。
4. 阶段 4 请求编辑与表单：v-model、KeyValueEditor、$attrs。
5. 阶段 5 发送与响应：fetch、AbortController、超时、ResponsePanel。
6. 阶段 6 历史与重放：写入、截断、过滤、重放、清空。
7. 阶段 7 环境变量：激活环境、变量替换、编辑。
8. 阶段 8 组件通信：props/emit、provide/inject、mitt、插槽。
9. 阶段 9 生命周期与清理：模板 ref、nextTick、定时器/订阅清理。
10. 阶段 10 设置与数据：嵌套路由、主题、导入导出、重置。

每个阶段写：目标、涉及文件、输入输出、验收标准（可勾选）、对应卡片编号。

## 8. 构建与验收（每个项目都要跑）

```bash
npm install --no-audit --no-fund --cache /d/work/code/zx/.npm-cache
npm run build
npm run dev -- --port <端口> --strictPort   # 后台起，curl 验证后 kill
```

端口：vue3 参考 5175、vue3 练习 5176、vue2 参考 5177、vue2 练习 5178。

冒烟（history 模式由 Vite dev 回退 index.html）：
`curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:<端口><路径>` 对 `/`、`/collections`、`/collections/demo`、`/history`、`/environments`、`/settings`、`/settings/general`、`/settings/data`、`/definitely-not-found` 全部应为 200。

依赖版本（写死，避免漂移）：
- vue3：`vue@3.5.13`、`vue-router@4.5.0`、`pinia@2.3.0`、`mitt@3.0.1`；dev：`vite@5.4.11`、`@vitejs/plugin-vue@5.2.1`。
- vue2：`vue@2.7.16`、`vue-router@3.6.5`、`vuex@3.6.2`；dev：`vite@5.4.11`、`@vitejs/plugin-vue2@2.3.3`。
