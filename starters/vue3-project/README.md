# Vue 3 API 调试台 · 参考版

一个用来学 Vue 3 的「可运行教学项目」：界面是 Postman 的精简版（集合 / 请求 / 发送 / 历史 / 环境变量 / 设置），
代码里用 `@impl VUE3-x.y.z` 标记把 `content/cards/catalog.json` 的 **79 个知识点**逐一钉在真实实现上。

- 技术栈：Vue **3.5.13**（组合式 API + `<script setup>`）、Vue Router **4.5.0**、Pinia **2.3.0**、
  mitt **3.0.1**、Vite **5.4.11**、`@vitejs/plugin-vue` **5.2.1**
- 没有 TypeScript、没有 UI 组件库、没有 CSS 框架、没有 axios（HTTP 层就是 `fetch` + `AbortController`）
- 纯教学用途：数据存在浏览器 localStorage，发送请求打的是你自己填的 URL

## 启动

```bash
cd starters/vue3-project
npm install --no-audit --no-fund --cache /d/work/code/zx/.npm-cache
npm run dev          # 默认 5173；固定端口用 npm run dev -- --port 5175 --strictPort
npm run build        # 产物在 dist/
npm run preview
node scripts/check-coverage.mjs   # 知识卡覆盖校验（缺卡非 0 退出）
```

> 如果 npm 缓存目录在 C 盘不可写，给 install 加 `--cache /d/work/code/zx/.npm-cache`。
>
> 本机沙箱限制（重要）：DSH 沙箱禁止 Node 启动**带 stdio 管道**的子进程（`spawn EPERM`），
> 而 `vite` / `vite build` 会用 esbuild 子进程打包配置与依赖，所以直接调用 CLI 会挂。
> 因此本项目的 `dev` / `build` / `preview` 三个 npm 脚本都改成了 Vite 的编程式 API：
> `scripts/dev.mjs`、`scripts/build.mjs`、`scripts/preview.mjs`，配合
> `scripts/preload.cjs`（屏蔽 Vite 启动时的 `net use` 探测）和
> `scripts/vue-flags-plugin.mjs`（用纯 JS 替换 `__VUE_*` 与 `import.meta.env.*`，
> 代替 esbuild 的 define）。另外 `.npmrc` 里写了 `ignore-scripts=true`，
> 让 `npm install` 跳过依赖的安装脚本——esbuild 的二进制由平台包直接提供，
> 跳过脚本不影响本项目的构建与运行。换一台正常机器时，这套脚本同样能用。

## 页面清单

| 路由 | 页面 | 职责 |
| --- | --- | --- |
| `/` | 工作台 `DashboardView` | 概览统计、快捷发送、最近历史、mitt 事件广播演示 |
| `/collections` | 集合列表 `CollectionsView` | 新建 / 删除集合，进入详情 |
| `/collections/:collectionId` | 集合详情 `CollectionDetailView` | 编辑集合名/描述/Base URL，管理请求列表（增删） |
| `/collections/:collectionId/requests/:requestId` | 请求详情 `RequestDetailView` | 编辑请求、发送、取消、查看响应头/响应体、写入历史 |
| `/history` | 历史 `HistoryView` | 按方法/关键词过滤、查看统计、重放、清空 |
| `/environments` | 环境 `EnvironmentsView` | 切换当前环境、增删环境、编辑变量、查看插值预览 |
| `/settings` | 设置 `SettingsView` | 父路由外壳，重定向到 `/settings/general` |
| `/settings/general` | 常规设置 `SettingsGeneralView` | 主题、密度、超时、历史上限、恢复默认 |
| `/settings/data` | 数据管理 `SettingsDataView` | 导出 JSON、导入 JSON、查看占用、重置全部数据 |
| `/:pathMatch(.*)*` | 404 `NotFoundView` | 兜底路由，展示不存在的路径并返回 |

路由守卫会校验 `:collectionId` / `:requestId` 是否存在：手改地址进入不存在的资源时，
重定向回 `/collections?missing=...`，而不是渲染空白页。

「发送真实 HTTP 请求」的链路：`RequestDetailView` → `useRequestRunner` → `api/http.js` →
`fetch`；超时由 `AbortController` + `setTimeout` 实现，变量 `{{baseUrl}}` / `{{变量名}}` 在发送前替换，
取消按钮调用 `runner.cancel()` 立即中断请求。

## 覆盖说明

- 79 个编号全部有 `@impl` 标记，`node scripts/check-coverage.mjs` 输出 `79 / 79`；
- 标记格式：`// @impl VUE3-4.1.4 这里实现了 watch 的 immediate`，**必须在同一行（或下一行）写明实现了什么**；
- `docs/coverage.json` 采用规格第 5 节的形状：

```json
{
  "project": "vue3-project",
  "generatedBy": "node scripts/check-coverage.mjs --write",
  "total": 79,
  "cards": {
    "VUE3-2.1": [{ "file": "src/stores/settings.js", "kind": "impl", "note": "这里实现了……" }]
  }
}
```

- `kind` 只允许 `impl|demo|card|todo`；参考版不允许 `todo`，脚本发现即报错；
- 同一文件里同一编号只写一次；编号必须存在于目录中，拼错会报「未知编号」；
- 重新生成映射：`node scripts/check-coverage.mjs --write`。

`docs/reading-order.md` 给出了从入口到 404 的 40 步阅读顺序，以及「编号 → 文件」速查表。

## 目录结构

```
vue3-project/
  package.json  vite.config.js  index.html  README.md  .npmrc
  docs/reading-order.md  docs/coverage.json
  scripts/check-coverage.mjs  scripts/build.mjs  scripts/dev.mjs
  scripts/preview.mjs  scripts/preload.cjs  scripts/vue-flags-plugin.mjs
  src/main.js  src/App.vue  src/styles.css
  src/router/index.js
  src/api/http.js
  src/data/seed.js
  src/utils/{id,format,storage}.js
  src/stores/{index,collections,environments,history,settings}.js
  src/composables/{useToast,useRequestRunner}.js
  src/components/{AppShell,AppPanel,AppButton,AppInput,KeyValueEditor,
                  RequestMethodBadge,ResponsePanel,ToastHost,EmptyState}.vue
  src/views/{Dashboard,Collections,CollectionDetail,RequestDetail,History,
             Environments,Settings,SettingsGeneral,SettingsData,NotFound}View.vue
```

## 数据与已知限制

- 持久化：`localStorage`，统一前缀 `vue3-console:`，写入由 `stores/index.js` 里的 Pinia 插件完成；
  想从头开始用「设置 → 数据 → 重置全部数据」，或清掉该前缀的键。
- 历史记录只保存「请求名 + 方法 + 最终 URL + 状态 + 耗时」，用于重放时重新向该 URL 发一次；
  完整的请求头/响应体不落盘，避免 localStorage 被大响应撑爆。
- 主题/密度通过 `document.documentElement` 的 `data-theme` / `data-density` 切换，刷新后由 store 恢复。
- 页面里的 `https://httpbin.org/*` 只是演示地址，需要外网；内网环境请换成本地可访问的接口。
- 跨域由浏览器决定，Vite dev server 没有配置代理，接口返回 CORS 错误属于预期行为。

## 验收

```bash
npm run build
node scripts/check-coverage.mjs
# 起 dev 后逐条验证（都应 200）：
# / /collections /collections/demo /collections/demo/requests/demo /history
# /environments /settings /settings/general /settings/data /definitely-not-found
```
