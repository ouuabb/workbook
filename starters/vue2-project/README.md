# Vue 2 API 调试台 · 参考版

一个用 **Vue 2.7 选项式 API** 写成的接口调试工具：管理集合与请求、发送真实 HTTP 请求、保存并重放历史、切换环境变量，并把设置持久化到 `localStorage`。它同时是一份可运行的教学参考——79 张 Vue 3 知识卡全部落在真实代码上，每张 Vue 3 专属 API 都在注释里给出 Vue 2 的对应写法。

- 共享规格：[`../../docs/project-spec.md`](../../docs/project-spec.md)
- 阅读路径：[`docs/reading-order.md`](docs/reading-order.md)
- 卡片映射：[`docs/coverage.json`](docs/coverage.json)

## 技术栈

| 依赖 | 版本 | 用途 |
| --- | --- | --- |
| vue | 2.7.16 | 选项式 API、`new Vue()`、`Vue.use()` |
| vue-router | 3.6.5 | `mode: 'history'`、嵌套路由、`*` 通配、三类守卫 |
| vuex | 3.6.2 | 四个命名空间模块 + 持久化插件 |
| vite | 5.4.11 | 开发服务器与构建 |
| @vitejs/plugin-vue2 | 2.3.3 | 编译 `.vue` 单文件组件 |

没有 TypeScript、UI 组件库、CSS 框架，也没有 axios：请求直接使用浏览器 `fetch`。

## 快速开始

```bash
cd starters/vue2-project
npm install
npm run dev -- --port 5177 --strictPort
```

打开 <http://127.0.0.1:5177/>。构建与覆盖校验：

```bash
npm run build            # 产物在 dist/
npm run check:coverage   # 79 张卡齐全、coverage.json 与源码一致才返回 0
```

### 受限环境说明

本仓库的验证环境禁止 Node 创建子进程，而 Vite 5 在 Windows 上会调用 `net use` 探测路径、并用 esbuild 处理配置和 `process.env.NODE_ENV`。因此：

- `scripts/vite-run.mjs` 先屏蔽内网盘探测，再以 `configFile: false`、`esbuild: false` 启动 Vite；
- `vite.config.js` 中的 `replaceNodeEnv()` 在 transform 阶段直接替换 `process.env.NODE_ENV`，避免 Vite 的 define 插件调用 esbuild；
- `build.minify` 在这个启动器里关闭（仅此环境；正常电脑可直接用 `npx vite build`）。

这些是**环境适配**，不是业务实现。普通电脑上 `npm install && npx vite` 即可，不需要该启动器。

## 页面与功能

| 路径 | 视图 | 主要内容 |
| --- | --- | --- |
| `/` | Dashboard | 集合/请求/历史统计、方法分布、运行时配置、最近历史 |
| `/collections` | Collections | 新建、编辑、删除集合，进入详情 |
| `/collections/:collectionId` | CollectionDetail | 集合信息、请求列表、新建/编辑/删除请求 |
| `/collections/:collectionId/requests/:requestId` | RequestDetail | 编辑方法/URL/Headers/Query/Body，发送、取消、超时，查看最终请求与响应 |
| `/history` | History | 按方法/状态/关键词过滤，重放，单条删除，清空 |
| `/environments` | Environments | 环境 CRUD、激活环境、变量增删改、`{{变量}}` 替换预览 |
| `/settings` | Settings | 嵌套路由的父级页签容器 |
| `/settings/general` | SettingsGeneral | 主题、密度、默认超时、历史上限、重置、只读预览 |
| `/settings/data` | SettingsData | 导出 JSON、导入 JSON、清空历史、恢复种子数据 |
| `/definitely-not-found` | NotFound | 通配 `*` 与守卫重定向的落点 |

路由细节：`history` 模式；`/settings` 重定向到 `general`；两个详情页用 `beforeEnter` 做集合/请求存在性校验，不存在时带 `query.from` 跳到 404；全局 `beforeEach` 写 `document.title`，`afterEach` 置顶并写 `data-route`。

## 数据模型

```
Collection ── requests[] ── Request
  id/name/description/baseUrl/color      id/name/method/url/headers[]/params[]/body/bodyType
                                         headers/params 的每一项是 { id, key, value, enabled }

HistoryEntry { id, requestId, requestName, method, url, status, ok, durationMs, at }
Environment  { id, name, active, variables[] }   // variables 项同 KeyValue
Settings     { theme: 'light'|'dark', density: 'comfortable'|'compact', timeoutMs, historyLimit }
```

种子数据在 `src/data/seed.js`：两个集合（公开 API 练习、本地与变量）、四个请求、两个环境（httpbin / 本地）、默认设置。首次打开时由 Vuex 初始化；之后的修改写入 `localStorage` 的 `vue2-console:` 前缀键。

URL 解析顺序：绝对 URL 原样使用 → 否则拼集合 `baseUrl` → 拼相对 `url` → 替换 `{{变量}}`（激活环境里 `enabled` 的变量）→ 追加启用的 Query 参数。

## 一次请求的数据流

```
RequestDetailView
  └─ mixins/requestRunner.runRequest()
       ├─ api/http.resolveUrl()       拼接 baseUrl、替换 {{变量}}
       ├─ api/http.buildHeaders()     合并启用行
       ├─ fetch(url, { signal })      AbortController；超时用 setTimeout + abort
       ├─ 成功：读取 status/headers/body，计算 duration/size
       └─ 失败：返回 status 0 的结果对象，不向组件抛异常
  └─ dispatch('history/record')       截断到 settings.historyLimit
  └─ ResponsePanel                   渲染最终 URL、状态、耗时、响应头、响应体
```

“取消”和“超时”都走同一个 `AbortController`，但结果里的提示不同；网络失败返回 `status: 0`，页面仍然能展示错误而不是白屏。

## Vue 2 惯用法清单

- **状态**：`src/store/modules/*` 全部是 `namespaced: true`，视图用 `mapState` / `mapGetters` / `mapActions`，派生值放 `computed`。
- **复用**：`src/mixins/requestRunner.js` 管发送，`src/mixins/toastMixin.js` 管提示；两者都通过 `this` 访问组件实例。
- **格式化**：`src/filters/format.js` 注册全局 `formatTime`、`formatDateTime`、`formatDuration`、`formatStatus`，模板里写 `{{ value | formatDuration }}`。
- **`v-model`**：`AppInput` 用 `value` / `input`；`KeyValueEditor` 声明 `model: { prop: 'rows', event: 'change' }` 演示自定义 v-model 名。
- **透传**：`AppButton` 设 `inheritAttrs: false`，把 `$attrs` 绑到原生 `<button>`、`$listeners` 绑 `click`，并单独 `$emit('pressed')`。
- **注入**：`App.vue` 用选项式 `provide()` 提供 `appMeta` 与 `themeState`；`Dashboard` / `AppShell` 用 `inject` 读取。
- **路由**：`new VueRouter({ mode: 'history' })`、懒加载、`*` 通配、`beforeEach` / `afterEach` / `beforeEnter`。
- **生命周期**：`created` 读本地、`mounted` 操作 DOM、`beforeDestroy` 清理事件与定时器。

## 目录结构

```
vue2-project/
├─ package.json  vite.config.js  index.html  README.md
├─ docs/
│  ├─ reading-order.md        # 建议阅读顺序与数据流
│  └─ coverage.json           # 79 卡 → 文件/kind/说明
├─ scripts/
│  ├─ check-coverage.mjs      # 覆盖校验，缺卡非 0 退出
│  └─ vite-run.mjs            # 受限环境启动器（规格外，见上文）
├─ src/
│  ├─ main.js  App.vue  styles.css
│  ├─ router/index.js
│  ├─ api/http.js
│  ├─ data/seed.js
│  ├─ utils/{id,format,storage}.js
│  ├─ filters/format.js
│  ├─ mixins/{requestRunner,toastMixin}.js
│  ├─ store/
│  │  ├─ index.js
│  │  ├─ plugins/persist.js
│  │  └─ modules/{collections,history,environments,settings}.js
│  ├─ components/
│  │  └─ {AppShell,AppPanel,AppButton,AppInput,KeyValueEditor,
│  │      RequestMethodBadge,ResponsePanel,ToastHost,EmptyState}.vue
│  └─ views/
│     └─ {Dashboard,Collections,CollectionDetail,RequestDetail,History,
│         Environments,Settings,SettingsGeneral,SettingsData,NotFound}View.vue
└─ dist/                      # npm run build 的产物（未纳入源码统计）
```

## 知识卡覆盖

- `content/cards/catalog.json` 中的 **79 个编号全部覆盖**，标记位置 81 处：`@impl` 38 处、`@demo` 0 处、`@card` 43 处（38 个 impl 位置分布在 36 个编号上，另有两个编号各有两个实现位置）。
- 以 `@impl` 标记的编号对应本项目里真实可运行的实现；Vue 3 专属语法（`setup`/`script setup`、`ref`/`reactive`/`toRef`、`defineProps`/`defineEmits`、`modelValue`、组合式生命周期、`watchEffect`、`mitt`、composables 等）按规格用 `@card`，并在注释里写明 Vue 2 的对应写法。
- 标记分散在 30 多个文件里，没有把编号堆到单个文件；同一文件同一编号只出现一次。
- `node scripts/check-coverage.mjs` 会同时校验：catalog 全部编号存在、源码没有两级编号、`@card` 带“Vue 2”说明、参考版没有 `@todo`、`coverage.json` 的文件/kind 与源码一致。

## 验证记录

- `npm run build`：通过，49 个模块，产物在 `dist/`。
- 路由冒烟：`/`、`/collections`、`/collections/demo`、`/collections/demo/requests/demo`、`/history`、`/environments`、`/settings`、`/settings/general`、`/settings/data`、`/definitely-not-found` 均返回 200。
- 源码模块冒烟：33 个 `.vue` / `.js` 模块经 dev server 编译均返回 200。
- Store/API 冒烟：集合与请求 CRUD、历史截断、环境切换、设置重置、URL 变量替换、查询串编码均通过断言。
- `npm run check:coverage`：通过（79 张卡、81 个位置）。

## 已知边界

- 沙箱无法启动无头浏览器（mojo 通道被拒），因此没有做真实浏览器渲染/E2E；构建、模块编译、路由与纯逻辑已覆盖。
- `localStorage` 按浏览器 profile 隔离；更换端口或清除站点数据会回到种子状态。
- “重放”会按历史快照里的方法、最终 URL（已包含查询串）、Headers 与 body 重新发送一次，并把新结果追加成一条新历史；不会覆盖原记录。
