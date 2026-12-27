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

如果当前线路还没安装依赖，点工作区的“开始本题”会自动执行安装并启动预览，也可以手动执行：

```bash
npm install --prefix tracks/<track>
```

运行工作台测试：

```bash
npm test --prefix workbench
```

## 智能讲解配置

“讲解”需要接一个大模型接口和只读的 zx 接口。配置写在仓库外的本机文件 `~/.workbook-workbench/config.json`：

```json
{
  "model": {
    "baseUrl": "https://api.deepseek.com",
    "apiKey": "sk-...",
    "model": "deepseek-chat",
    "headers": {}
  },
  "zx": {
    "baseUrl": "https://你的-zx-站点",
    "apiKey": "zxk_..."
  }
}
```

也可以用环境变量覆盖：

| 环境变量 | 说明 |
| --- | --- |
| `WORKBENCH_CONFIG` | 配置文件路径，默认 `~/.workbook-workbench/config.json` |
| `WORKBENCH_DATA_DIR` | 进度与缓存目录，默认 `~/.workbook-workbench` |
| `WORKBENCH_LLM_BASE_URL` / `WORKBENCH_LLM_API_KEY` / `WORKBENCH_LLM_MODEL` | 模型接口地址、Key、模型名；Key 也可以来自 `DEEPSEEK_API_KEY` |
| `WORKBENCH_ZX_BASE_URL` / `WORKBENCH_ZX_API_KEY` | zx 站点地址与只读 API Key |

zx Key 需要能读知识卡和查询关系；没有在本配置里写 `zx` 时，会尝试读取 DSH 插件的 `~/.dsh/zx-notes/settings.json`。Key 只保存在本机，由工作台服务端使用，不会返回浏览器。

讲解面板未配置时会在侧栏显示配置文件路径；写好配置后点“重新读取配置”即可，不必刷新整个工作台。

`model.headers` 可选，用于网关要求的额外请求头。模型地址是 `opencode.ai` 时，工作台会自动为每个提问会话加上必需的 `x-opencode-session` 请求头。

## 讲解怎么工作

- 每次提问都会用当前练习清单里的 `cardRid` 取线上**整张锚点知识卡**，不会只取搜索摘要或 `知识索引.md`；
- 模型可以调用 `search_cards` 搜索候选知识卡、`relations` 看关联卡、`get_card` 取候选卡全文。**搜索负责发现，引用只认取过全文的卡**；
- 回答按“知识点还原 → 对应你当前这一步 → 下一步”组织，每处结论标来源卡片编号；来源卡片单独列在回答下方，可点回 zx；
- 回答中引用未取全文的卡片会触发一次自动修正；修正后仍存在时在回答下方给出警告；
- 线上卡片与清单快照的 `cardHash` 不一致时，以线上最新卡为准，并提示练习侧材料可能滞后；
- 卡片和搜索都没有覆盖时，明确说“知识库未覆盖”，不用模型自己的记忆补充。

## 能力

- 首页是练习汇总页：不分开左右栏，只列九条线的练习数与进度；点一条线进入这条线自己的索引页，按阶段列出全部练习；
- 汇总页顶部搜索九条线的全部练习；线索引页按阶段列出练习，点练习进入工作区；
- 工作区顶部有位置、“选题”、讲解开关、进度，以及“编辑 / 文档 / 预览”页签，文档页签内再分知识索引、README、理解题、验收单；
- 点“选题”打开可搜索、按线筛选的练习列表，直接跳到任意一题；
- 编辑时实时自动保存；切换文件、切换练习或返回索引时会等待当前修改保存完成，保存失败则留在当前题；
- 练习页面包屑的线名返回当前线索引页，“汇总”回到汇总页；
- 练习步骤条：读知识索引 → 找任务 → 改代码 → 预览自检 → 答理解题 → 对验收单；点步骤会切到对应页签；
- “开始本题”：检查并安装当前线路依赖，启动预览，打开含 `TODO` 的文件，并把练习标记为“在做”；
- “讲解”：侧栏提问，自动带上当前文件、当前步骤、进度和预览控制台报错；提供快捷问题；回答下方列出来源卡片；
- 读取当前练习的 README、理解题、知识索引、验收单；
- 在文档页签里点理解题的“编辑”切到编辑页签；
- 编辑并自动保存当前练习的 `index.html`、`理解题.md` 和 `src/` 文件；
- 进入练习时自动启动当前练习的 Vite 预览，点“预览”页签查看；会先保存未保存的修改，保存后由 Vite 热更新；预览页签带控制台，显示页面内的 console 输出和运行时错误；
- 练习进度和步骤保存到本机服务的 `~/.workbook-workbench/state.json`，不写回仓库；首次加载会把旧版 `localStorage` 里的进度迁移过去。

## 实现

- `server.mjs`：原生 Node HTTP 服务，提供 `/api/exercises`、`/api/exercise`、`/api/file`、`/api/preview`、`/api/preview/stop`、`/api/coach/status`、`/api/coach/ask`、`/api/progress`、`/api/exercise/prepare`，并托管 `dist/` 前端。
- `coach/`：配置读取（`config.mjs`）、zx 取卡与搜索（`zx.mjs`）、模型接口（`model.mjs`）、进度存储（`state.mjs`）、讲解循环与引用校验（`coach.mjs`）。
- `src/`：Vue 3 + CodeMirror 6 的前端；`build.mjs` 用 Vite 构建到 `dist/`，`dist/` 不入库。
- 预览进程是一次只保留一个的 Vite 进程，默认从 `5280` 起寻找空闲端口；工作台退出时会清理它。
- 文件写入只允许当前练习目录的 `index.html`、`理解题.md` 与 `src/` 下已有文件；README、知识索引、验收单只读。服务默认只绑定 `127.0.0.1`。
- 讲解每次最多取 6 张卡片全文、最多 8 轮检索与回答，另有一次收尾作答和一次引用修正；超限后要求基于已取卡片作答。

工作台不参与 `npm run build:site`，也不会发布到 GitHub Pages；主要练习方式仍是 `npm run ex -- <线> <slug>`。
