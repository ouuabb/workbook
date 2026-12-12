# Vue 2 API 调试台 · 练习版

这是 [`../vue2-project`](../vue2-project)（参考版）的**练习版**：目录结构、10 个页面/路由、9 个组件、样式、Vuex 形状、API 与数据模型、种子数据全部保留，只把 69 张 VUE2 知识卡拆成两种状态：

- **45 张核心卡**改成 `@todo`：注释里写明目标、输入、输出、验收与提示，源码里留可运行的占位实现；
- **24 张背景卡**保持 `@card`：只读讲解，说明 Vue 2 的选项式写法、边界与常见错误。

练习时按 [`docs/stages.md`](docs/stages.md) 的十个阶段顺序做，每个 `@todo` 都在同阶段有验收 checklist。

- 专项练习：[`docs/vue2-router-vuex-stages.md`](docs/vue2-router-vuex-stages.md)
- 共享规格：[`../../docs/project-spec.md`](../../docs/project-spec.md)
- 练习手册：[`docs/stages.md`](docs/stages.md)
- 卡片映射：[`docs/coverage.json`](docs/coverage.json)
- 阅读路径：[`docs/reading-order.md`](docs/reading-order.md)

## 与参考版的差异

| 项目 | 参考版 `vue2-project` | 练习版 `vue2-project-exercises` |
| --- | --- | --- |
| 卡片状态 | 69 张 VUE2 卡全部引用，`@impl` / `@card` | 45 张 `@todo` + 24 张 `@card`，无 `@impl` / `@demo` |
| 包名 | `vue2-console` | `vue2-console-exercises` |
| 开发端口 | 5177 | **5178** |
| 覆盖校验 | 69 卡、禁止 `@todo` | 69 卡、`@todo` 45 张、`@todo` 必须出现在 `docs/stages.md` 同阶段 |
| 页面与样式 | 完整 | 完全保留，占位实现保证可构建、可打开 |

两端共享同一份 `content/cards/vue2-core/catalog.json`、同一套目录结构和数据模型；练习版不新增依赖、不删页面/组件/样式、不改技术栈。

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
cd starters/vue2-project-exercises
npm install --no-audit --no-fund --ignore-scripts --cache /d/work/code/zx/.npm-cache
npm run dev -- --port 5178 --strictPort
```

打开 <http://127.0.0.1:5178/>。构建与覆盖校验：

```bash
npm run build            # 产物在 dist/
npm run check:coverage   # 69 卡齐全、@todo 45 张、阶段一致才返回 0
```

### 受限环境说明

本仓库的验证环境禁止 Node 创建子进程，而 Vite 5 在 Windows 上会调用 `net use` 探测路径、并用 esbuild 处理配置和 `process.env.NODE_ENV`。因此：

- `scripts/vite-run.mjs` 先屏蔽内网盘探测，再以 `configFile: false`、`esbuild: false` 启动 Vite；
- `vite.config.js` 中的 `replaceNodeEnv()` 在 transform 阶段直接替换 `process.env.NODE_ENV`，避免 Vite 的 define 插件调用 esbuild；
- `build.minify` 在这个启动器里关闭（仅此环境；正常电脑可直接用 `npx vite build`）。

这些是**环境适配**，与练习内容无关。

## 十个阶段

`npm run dev` 起服务后，按阶段完成 `@todo`，每阶段都跑一次 `npm run check:coverage`。

| 阶段 | 主题 | `@todo` | 手工验收入口 | 验收命令 |
| --- | --- | --- | --- | --- |
| 1 | 骨架与路由 | 3 | `/`、`/definitely-not-found` | `npm run build` + 访问两条路由 |
| 2 | 状态与持久化 | 4 | `/collections` 后刷新 | `npm run check:coverage` + 看 `localStorage` 的 `vue2-console:*` |
| 3 | 集合 CRUD | 2 | `/collections` | 增删改集合后看列表/详情同步 |
| 4 | 请求编辑与表单 | 5 | `/collections/demo/requests/demo` | 改名称/Params/Headers 后保存；脏表单切路由看确认框 |
| 5 | 发送与响应 | 3 | 请求详情页“发送” | 发送 httpbin GET 看 200；超时 1ms 看失败提示 |
| 6 | 历史与重放 | 3 | `/history` | 过滤、清空、重放后看提示与新历史 |
| 7 | 环境变量 | 7 | `/environments` | 新建环境/变量并激活，回请求详情看 `{{baseUrl}}` 替换 |
| 8 | 组件通信 | 7 | `/collections`、主题按钮 | 重命名面板、toast、主题切换 |
| 9 | 生命周期与清理 | 6 | `/dashboard` | 点“检查面板引用”；反复切页看控制台无泄漏报错 |
| 10 | 设置与数据 | 5 | `/settings/general`、`/settings/data` | 改主题/超时、导出、导入、重置 |

统一的验证命令：

```bash
npm run build
npm run dev -- --port 5178 --strictPort   # 另一个终端
npm run check:coverage
```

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

## 数据模型

```
Collection ── requests[] ── Request
  id/name/description/baseUrl/color      id/name/method/url/headers[]/params[]/body/bodyType
                                         headers/params 的每一项是 { id, key, value, enabled }

HistoryEntry { id, requestId, requestName, method, url, status, ok, durationMs, at }
Environment  { id, name, active, variables[] }   // variables 项同 KeyValue
Settings     { theme: 'light'|'dark', density: 'comfortable'|'compact', timeoutMs, historyLimit }
```

种子数据在 `src/data/seed.js`：两个集合、四个请求、两个环境、默认设置。首次打开由 Vuex 初始化；之后的修改写入 `localStorage` 的 `vue2-console:` 前缀键。

URL 解析顺序：绝对 URL 原样使用 → 否则拼集合 `baseUrl` → 拼相对 `url` → 替换 `{{变量}}`（激活环境里 `enabled` 的变量）→ 追加启用的 Query 参数。

## 目录结构

```
vue2-project-exercises/
├─ package.json  vite.config.js  index.html  README.md
├─ docs/
│  ├─ stages.md               # 十阶段练习手册（TODO ↔ 阶段 ↔ 验收）
│  ├─ reading-order.md        # 建议阅读顺序与数据流
│  └─ coverage.json           # 69 卡 → kind/stage/文件
├─ scripts/
│  ├─ check-coverage.mjs      # 覆盖校验：69 卡、todo 45、阶段一致
│  └─ vite-run.mjs            # 受限环境启动器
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

## TODO 格式

每张核心卡都是同一套五段式注释，外加可编译的占位实现：

```js
// TODO [阶段 5 · 发送] @todo VUE2-10.2
// 目标：把一次请求真正发出去（拼 URL、过滤启用项、fetch + 超时）
// 输入：collection、request、当前激活环境、timeoutMs
// 输出：{ ok, status, statusText, durationMs, size, headers, body }
// 验收：httpbin GET /get 返回 200；超时 1ms 返回 ok:false,status:0
// 提示：先 resolveUrl，再 buildHeaders，最后 fetch + AbortController
```

占位实现只保证构建通过、页面能打开；验收以注释里的“验收”为准。完成一张卡就把 `@todo` 改为 `@card` 吗？不用——练习版保留 `@todo` 作为题目，交付物是**你的实现**，标记本身不要求改。

## 知识卡覆盖

- `content/cards/vue2-core/catalog.json` 的 **69 个编号全部出现**：`@todo` 45 张、`@card` 24 张，没有 `@impl` / `@demo`。
- `@todo` 分布在 20 多个文件，覆盖路由、store、mixins、组件与视图；每张都在 `docs/stages.md` 的同阶段有中文说明与验收项。
- `npm run check:coverage` 会校验：catalog 69 个编号齐全且无多余编号、源码标记与 `docs/coverage.json` 的 kind/文件/阶段一致、`@todo` 恰为 45 张、每个 `@todo` 出现在 `docs/stages.md` 对应阶段、`@card` 注释写明 Vue 2 对应写法、没有 `@impl` / `@demo`。

## 已知边界

- `localStorage` 按浏览器 profile 隔离；更换端口或清除站点数据会回到种子状态。
- “重放”按历史快照里的方法、最终 URL（已含查询串）、Headers 与 body 重新发送一次，并把新结果追加成一条新历史。
- 练习版的占位实现不保证业务动作正确（例如发送、导入导出、删除确认）；页面能打开、构建与路由校验能过，是刻意保留的最低可运行状态。
