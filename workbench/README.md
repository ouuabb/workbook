# Workbook 本地工作台

这是 `workbook` 仓库内的一个本地练习控制台，不替代原有练习方式。

## 启动

需要 Node.js 18 或更高版本（工作台使用 Node 内置的 `fetch`）。

```bash
npm install --prefix workbench
npm run workbench
```

默认地址：`http://127.0.0.1:6173/`。换端口：

```bash
npm run workbench -- --port 6174
```

如果当前线路还没安装依赖，预览前需要执行：

```bash
npm install --prefix tracks/<track>
```

## 能力

- 首页是练习汇总页：不分开左右栏，只列七条线的练习数与进度；点一条线进入这条线自己的索引页，按阶段列出全部练习；
- 汇总页顶部搜索七条线的全部练习；线索引页按阶段列出练习，点练习进入工作区；
- 工作区顶部有位置、“选题”、进度，以及“编辑 / 文档 / 预览”页签，文档页签内再分知识索引、README、理解题、验收单；
- 点“选题”打开可搜索、按线筛选的练习列表，直接跳到任意一题；
- 编辑时实时自动保存；切换文件、切换练习或返回索引时会等待当前修改保存完成，保存失败则留在当前题；
- 练习页面包屑的线名返回当前线索引页，“汇总”回到汇总页；
- 读取当前练习的 README、理解题、知识索引、验收单；
- 在文档页签里点理解题的“编辑”切到编辑页签；
- 编辑并自动保存当前练习的 `index.html`、`理解题.md` 和 `src/` 文件；
- 进入练习时自动启动当前练习的 Vite 预览，点“预览”页签查看；会先保存未保存的修改，保存后由 Vite 热更新；预览页签带控制台，显示页面内的 console 输出和运行时错误；
- 用浏览器 `localStorage` 记录“未开始 / 在做 / 已通过 / 待复习”，不改动仓库。

## 实现

- `server.mjs`：原生 Node HTTP 服务，提供 `/api/exercises`、`/api/exercise`、`/api/file`、`/api/preview`、`/api/preview/stop`，并托管 `dist/` 前端。
- `src/`：Vue 3 + CodeMirror 6 的前端；`build.mjs` 用 Vite 构建到 `dist/`，`dist/` 不入库。
- 预览进程是一次只保留一个的 Vite 进程，默认从 `5280` 起寻找空闲端口；工作台退出时会清理它。
- 文件写入只允许当前练习目录的 `index.html`、`理解题.md` 与 `src/` 下已有文件；README、知识索引、验收单只读。服务默认只绑定 `127.0.0.1`。

工作台不参与 `npm run build:site`，也不会发布到 GitHub Pages；主要练习方式仍是 `npm run ex -- <线> <slug>`。
