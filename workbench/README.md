# Workbook 本地工作台

这是 `workbook` 仓库内的一个本地练习控制台，不替代原有练习方式。

## 新电脑首次使用

1. 安装 Node.js 18 或更高版本。
2. 在仓库根目录安装工作台自己的依赖：

   ```bash
   npm install --prefix workbench
   ```

   等价于 `npm run workbench:install`。
3. 如果要使用“智能讲解”，准备本机配置。配置文件默认放在仓库之外，**不要提交到 Git**：

   macOS / Linux：

   ```bash
   mkdir -p ~/.workbook-workbench
   cp workbench/config.example.json ~/.workbook-workbench/config.json
   ```

   Windows PowerShell：

   ```powershell
   New-Item -ItemType Directory -Force "$env:USERPROFILE\.workbook-workbench" | Out-Null
   Copy-Item workbench\config.example.json "$env:USERPROFILE\.workbook-workbench\config.json"
   ```

   然后编辑该文件，填入自己的模型接口和 zx 接口地址、Key；权限说明和可选配置见下面“智能讲解配置”。
4. 在仓库根目录启动：

   ```bash
   npm run workbench
   ```

   打开终端输出的 `http://127.0.0.1:6173/`。不用讲解也可以直接启动，练习、编辑、预览和进度功能不需要配置。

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

“讲解”需要接一个大模型接口和只读的 zx 接口。配置写在仓库外的本机文件 `~/.workbook-workbench/config.json`（Windows 为 `%USERPROFILE%\.workbook-workbench\config.json`）。可以从 [config.example.json](config.example.json) 复制一份再填写：

```json
{
  "model": {
    "baseUrl": "https://api.deepseek.com",
    "apiKey": "sk-...",
    "model": "deepseek-chat",
    "headers": {},
    "maxTokens": 8192,
    "contextWindow": 64000,
    "retry": {
      "maxRetries": 5,
      "initialDelayMs": 500,
      "maxDelayMs": 10000,
      "jitterRatio": 0.1
    }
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
| `WORKBENCH_LLM_MAX_TOKENS` / `WORKBENCH_LLM_CONTEXT_WINDOW` | 模型单次输出上限（默认 8192）和上下文窗口（可选，填写后按输入占用自动收缩输出上限） |
| `WORKBENCH_ZX_BASE_URL` / `WORKBENCH_ZX_API_KEY` | zx 站点地址与只读 API Key |

zx Key 需要能读知识卡和查询关系；zx 地址和 Key 只从本工作台的配置文件或环境变量读取，不读取其他程序的配置。Key 只保存在本机，由工作台服务端使用，不会返回浏览器。

- **模型接口**：填 OpenAI 兼容的接口地址和自己的 Key（示例是 DeepSeek 开放平台，也可以用其他兼容服务；`model` 填对方支持的模型名）。`apiKey` 不要保留占位符。
- **zx 接口**：`baseUrl` 填 zx 站点根地址，`apiKey` 填 zx 后台「API Key」页创建的只读 Key；至少需要 `GET /api/resources`（搜索与读取资源）、`GET /api/resources/:id`（取卡片全文）、`GET /api/relations`（查关联卡）权限。如果知识卡不是公开的，还需要能读取私有资源。
- **敏感信息**：真实 Key 只放在 `~/.workbook-workbench/config.json` 或本机环境变量里，不要写进仓库、README、截图或问题反馈；仓库里只提交带占位符的 `workbench/config.example.json`。

讲解面板未配置时会在侧栏显示配置文件和缺失字段；写好配置后点侧栏的“刷新配置”（未配置状态下的“重新读取配置”按钮也可用）即可，不必刷新整个工作台。

`model.headers` 可选，用于网关要求的额外请求头。模型地址是 `opencode.ai` 时，工作台会自动为每个提问会话加上必需的 `x-opencode-session` 请求头。

`model.maxTokens` 默认 8192；`model.contextWindow` 可选，填写后会按请求输入的字符估算收缩本次 `max_tokens`。`model.retry` 可选，默认对 429/5xx、超时、网络错误和空响应最多重试 5 次（500ms 起步、最长 10s、±10% 抖动），响应返回的 `finish_reason` 会在回答被截断时给出提示。

常见排查：侧栏仍显示“未配置”时，按提示检查缺失字段和文件路径，保存后点“刷新配置”；模型接口报 401/404 时检查 Key、接口地址（通常以 `/v1` 结尾）和模型名；zx 报 403/404 时检查 Key 权限、站点地址以及知识卡是否为公开卡。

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
- “讲解”会带上本练习最近的问答作为上下文；回答渲染时不放行原始 HTML，外链只保留 http/https；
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
- 讲解每次最多取 6 张卡片全文（含本题锚点卡）、每轮最多执行 6 个工具调用、最多 8 轮检索与回答，工具结果总量上限 6 万字符；另有一次收尾作答和一次引用修正；超限后要求基于已取卡片作答。

工作台不参与 `npm run build:site`，也不会发布到 GitHub Pages；主要练习方式仍是 `npm run ex -- <线> <slug>`。
