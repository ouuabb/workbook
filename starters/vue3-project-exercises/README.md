# Vue 3 API 调试台 · 练习版

这是 `vue3-project`（参考版）的**练习副本**：目录结构、10 个页面/路由、9 个组件、样式、store 形状、
API 与数据模型、种子数据全部保留，只把 **51 处核心实现**挖成 `TODO`，其余 28 张卡以 `@card` 注释引用讲解。
想先看完整实现，去 `starters/vue3-project`；想动手写，就在本目录按 `docs/stages.md` 的十个阶段补。

## 与参考版的差异

| 项目 | 参考版 `vue3-project` | 练习版 `vue3-project-exercises` |
| --- | --- | --- |
| 实现状态 | 79/79 全部实现且可构建 | 51 处 `@todo` 留白（占位实现保证可构建、页面可打开） |
| 知识卡标记 | `@impl`（79 个） | `@todo`（51）+ `@card`（28），没有 `@impl` / `@demo` |
| 任务书 | 无（只有阅读顺序） | `docs/stages.md`：10 个阶段的目标、文件、输入输出、验收清单 |
| 覆盖校验 | 要求 79 全 `@impl` | 要求 79 全出现、kind 只能是 `todo`/`card`、todo 落在 45–55、todo 均在 `docs/stages.md` |
| 默认端口 | 5175 | **5176** |
| package name | `vue3-project` | `vue3-console-exercises` |

> 共同点（也是练习时不能动的部分）：技术栈 Vue 3.5.13 + Vue Router 4.5.0 + Pinia 2.3.0 + mitt 3.0.1 + Vite 5.4.11，
> 无 TypeScript、无 UI 库、无 CSS 框架、无 axios；数据在 localStorage（前缀 `vue3-console:`）；界面是 Postman 精简版。

## 启动

```bash
cd starters/vue3-project-exercises
npm install --no-audit --no-fund --ignore-scripts --cache /d/work/code/zx/.npm-cache
npm run dev          # 默认 5176（vite.config.js 里的固定端口）
npm run dev -- --port 5176 --strictPort
npm run build        # 产物在 dist/，必须成功
npm run preview
npm run check:coverage
```

> 沙箱限制：DSH 沙箱禁止 Node 启动带 stdio 管道的子进程（`spawn EPERM`），而 Vite 会用 esbuild 子进程。
> 所以本项目的 `dev` / `build` / `preview` 走编程式 API（`scripts/dev.mjs`、`scripts/build.mjs`、`scripts/preview.mjs`），
> 配合 `scripts/preload.cjs` 与 `scripts/vue-flags-plugin.mjs`。`.npmrc` 里 `ignore-scripts=true`，
> 安装时加 `--ignore-scripts` 也可。

## 十个阶段

完整任务书在 **`docs/stages.md`**（每阶段都有目标、涉及文件、输入/输出、验收 checkbox、对应卡片编号）。
Vue Router / Pinia 专项在 **`docs/router-pinia-stages.md`**，使用独立的 31 张专项卡（Router 16 张 + Pinia 15 张）。
速览：

| 阶段 | 主题 | `@todo` | 涉及文件 | 一句话验收 |
| --- | --- | --- | --- | --- |
| 1 | 骨架与路由 | 1 | `router/index.js` | 导航改标题；`/collections/nope` 与 404 兜底 |
| 2 | 状态与持久化 | 5 | `stores/index.js`、四个 store | 改主题刷新不丢；删 `vue3-console:*` 回种子 |
| 3 | 集合 CRUD | 4 | `stores/collections.js`、`CollectionsView`、`CollectionDetailView` | 新建/改标题/删请求全部落库 |
| 4 | 请求编辑与表单 | 9 | `RequestDetailView`、`KeyValueEditor`、`AppInput` | `v-model` 不丢字、KV 行可增删改、脏标记正确 |
| 5 | 发送与响应 | 5 | `useRequestRunner.js` | httpbin GET 200；1ms 超时 → `ok:false,status:0` |
| 6 | 历史与重放 | 4 | `stores/history.js`、`HistoryView` | 每次发送写一条、超上限截断、重放可用 |
| 7 | 环境变量 | 3 | `stores/environments.js`、`EnvironmentsView` | 切环境持久化；`{{var}}` 替换生效 |
| 8 | 组件通信 | 9 | `App.vue`、`AppButton`、`AppPanel`、`ResponsePanel` | 注入主题即时生效；插槽/透传/总线都通 |
| 9 | 生命周期与清理 | 8 | `AppShell`、`useToast`、`KeyValueEditor` | 定时器不泄漏；`nextTick` 后聚焦新行；滚动守卫 |
| 10 | 设置与数据 | 3 | `SettingsGeneralView`、`SettingsDataView` | 秒↔毫秒换算、`watchEffect` 文案、导入导出重置 |

### 每阶段验收命令

每个阶段都要先过这两条（下面的路由列表是阶段 1 起就应全绿）：

```bash
npm run build                          # 必须成功
npm run check:coverage                 # 必须 exit 0
```

然后起 dev，逐条确认入口可达（都应 200）：

```bash
npm run dev -- --port 5176 --strictPort &
for p in / /collections /collections/demo /collections/demo/requests/demo /history \
         /environments /settings /settings/general /settings/data /definitely-not-found; do
  curl -s -o /dev/null -w "%{http_code} $p\n" "http://127.0.0.1:5176$p"
done
```

各阶段在浏览器里的验收点（详见 `docs/stages.md`）：

- **阶段 1**：标题随导航变化；`/collections/nope` 跳回并带 `missing`；`/definitely-not-found` 显示 404。
- **阶段 2**：切主题 → 刷新仍在；localStorage 出现 `vue3-console:settings`；删键回种子；坏 JSON 不白屏。
- **阶段 3**：新建集合 +1 并跳详情；改标题即时保存；增删请求两步确认后生效。
- **阶段 4**：输入框不丢字；`type="password"` 透传；KV 行增删改；脏标记出现/消失。
- **阶段 5**：httpbin GET 返回 200；超时 1ms 返回 `ok:false / status:0`；发送中再点可取消。
- **阶段 6**：历史 +1；上限 10 时只留 10 条；筛选即时；重放再写一条。
- **阶段 7**：切环境刷新保持；改变量后请求 URL 用新值。
- **阶段 8**：注入的主题即时变化；`meta` 插槽出现「复制 cURL」；`type="submit"` 透传到原生按钮。
- **阶段 9**：来回切页面定时器数量不涨；toast 自动消失无幽灵；新增 KV 行自动聚焦；长响应回顶。
- **阶段 10**：秒↔毫秒、条数夹取；`watchEffect` 文案更新；导出→导入→重置闭环。

## 页面清单（与参考版一致）

| 路由 | 页面 | 职责 |
| --- | --- | --- |
| `/` | 工作台 `DashboardView` | 概览统计、快捷发送、最近历史、mitt 广播 |
| `/collections` | 集合列表 `CollectionsView` | 新建 / 删除集合，进入详情 |
| `/collections/:collectionId` | 集合详情 `CollectionDetailView` | 编辑名称/描述/Base URL，管理请求 |
| `/collections/:collectionId/requests/:requestId` | 请求详情 `RequestDetailView` | 编辑、发送、取消、看响应、写历史 |
| `/history` | 历史 `HistoryView` | 过滤、统计、重放、清空 |
| `/environments` | 环境 `EnvironmentsView` | 切换环境、增删环境、编辑变量 |
| `/settings` | 设置外壳 `SettingsView` | 父路由，重定向到 `/settings/general` |
| `/settings/general` | 常规设置 | 主题、密度、超时、历史上限、恢复默认 |
| `/settings/data` | 数据管理 | 导出、导入、占用、重置 |
| `/:pathMatch(.*)*` | 404 `NotFoundView` | 兜底路由 |

> 路由用 history 模式（`createWebHistory`），开发服务器对 `/history` 等路径回退到 `index.html`（200）；
> 生产部署时服务器也需要 fallback 到 `index.html`。真正的页面渲染要在浏览器里看（`http://127.0.0.1:5176/history`）。

## 留白说明

- `// TODO [阶段 5 · 发送] @todo VUE3-9.1.1` 之后固定跟五段：目标、输入、输出、验收、提示；
  函数签名与导出不要改，占位实现返回空数组 / 空结果 / 提示文案，保证 `npm run build` 通过、页面不白屏。
- `// @card VUE3-1.1.1 …` 是「这张卡在这里能看到完整实现」的引用，不需要改动。
- `docs/coverage.json` 由 `node scripts/check-coverage.mjs --write` 从源码标记生成，形状：
  `{"project":"vue3-project-exercises","total":79,"cards":{ "VUE3-2.1.1":[{ "file":"…","kind":"todo","note":"…" }] }}`。
- 校验规则（`scripts/check-coverage.mjs`）：79 个编号全出现；`kind` 只能是 `todo`/`card`；
  不允许 `@impl`/`@demo`；`@todo` 数量 45–55；每个 `@todo` 编号都必须在 `docs/stages.md` 里；
  同一文件同一编号只写一次；编号必须存在于 `content/cards/catalog.json`。

## 数据与已知限制

- 持久化：localStorage 前缀 `vue3-console:`，由 `stores/index.js` 的 Pinia 插件写入；
  清空用「设置 → 数据 → 重置全部数据」或手动删该前缀的键。
- 历史只存「请求名 + 方法 + 最终 URL + 状态 + 耗时」，不落盘请求头/响应体，避免撑爆 localStorage。
- 主题/密度通过 `<html data-theme>` / `<html data-density>` 切换，刷新后由 store 恢复。
- 页面里的 `https://httpbin.org/*` 是演示地址，需要外网；跨域由浏览器决定，CORS 报错属预期。
