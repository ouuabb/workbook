# Vue 双栈练习册

本仓库提供三块内容，互相独立、可分别使用：

1. **Vue 知识卡片（Vue 3 核心 79 张 + Vue 2 核心 69 张）**：另有 Vue Router/Pinia 专项 31 张、Vue 2 路由/Vuex 专项 24 张，均不并入核心覆盖基线；发布在 zx 知识库，按原子知识点拆分，每张卡有概念、最小示例、边界与常见错误、项目落点、自测题。
2. **四套 API 调试台教学项目**：Vue 3 参考版 / 练习版、Vue 2 参考版 / 练习版；同一个多页面场景，四种技术组合。
3. **静态课程站**：Vue 2 / Vue 3 两门知识讲解，加上四套完整项目下载，构建为 `site/`。只保留 Vue 2 / Vue 3 两条线，不再有 starter 和独立 Router/Pinia 课程 tab。

## Vue Router / Pinia 专项卡

- 卡片系列：`Vue Router 与 Pinia 专项卡`（Vue 3 技术栈，公开），共 31 张：Vue Router 4 16 张（`VUE3-11.x`）+ Pinia 15 张（`VUE3-12.x`）。
- 本地源文件：`content/cards/router-pinia/`（catalog、rids、cards、index）；容器与索引的 rid 以 `content/cards/router-pinia/catalog.json` 为准，线上同步状态以线上实际为准。
- 不并入 79 张 Vue3 核心卡；Vue3 两套项目维持 79/79，Vue2 两套项目使用独立的 69 张 VUE2 核心卡（69/69）。
- 专项练习：`starters/vue3-project-exercises/docs/router-pinia-stages.md`（R1–R4 / P1–P4）。

## Vue 2 路由与 Vuex 专项卡

- 卡片系列：`Vue 2 路由与 Vuex 专项卡`（Vue 2 技术栈），共 24 张：Vue Router 3 12 张（`VUE2-11.x`）+ Vuex 3 12 张（`VUE2-12.x`）。
- 本地源文件：`content/cards/vue2-router-vuex/`（catalog、rids、cards、index）。旧容器与旧索引已停用；新容器与索引的 rid 以 `content/cards/vue2-router-vuex/catalog.json` 为准，线上同步状态以线上实际为准。
- 不并入 69 张 VUE2 核心卡（核心卡是 `VUE2-13` / `VUE2-14`），也不改变练习版 45 个 `@todo` 与 69/69 基线。
- 专项练习：`starters/vue2-project-exercises/docs/vue2-router-vuex-stages.md`。

## Vue 2 核心卡

- 卡片系列：`Vue 2 核心知识卡`（公开，69 张 + 索引卡 `VUE2-0`）；容器与索引 rid 以 `content/cards/vue2-core/catalog.json` 为准，线上同步状态以线上实际为准。
- 本地源文件：`content/cards/vue2-core/`（catalog、rids、cards、index）。
- Vue2 参考版/练习版共享该 catalog；练习版 45 个 `@todo`、24 张只读 `@card`。

## 知识卡片

卡片类型是 `knowledge-card`（不是 note）：编号校验、版本生成、公开页渲染都只对这个类型生效。目录与内容在 `content/cards/`：

- `catalog.json`：Vue3 核心 79 张卡的编号、标题、来源旧笔记、一句话概念、项目落点；Vue2 核心使用 `vue2-core/catalog.json`（69 张）；专项分别是 `router-pinia/catalog.json`（31 张）与 `vue2-router-vuex/catalog.json`（24 张）。
- `cards/cards/*.md`：Vue3 核心卡正文源文件，固定五段结构；Vue2 核心与两套专项的正文分别在同名子目录的 `cards/` 下。
- `rids.json`：编号 → zx 资源 rid。
- `coverage.json`：每张卡在四套项目里的覆盖等级与位置。
- `index.md`、`coverage-note.md`：发布到 zx 的总索引与覆盖表。

线上位置：

- 公开容器：<https://cordis.234.wiki/?c=211ab532-1c5a-4cb2-ab5e-8c84e605d39d>
- 总索引（note）：<https://cordis.234.wiki/notes/15cea399-b58a-4dbc-94c9-8516df2406fd>
- 项目覆盖表（note）：<https://cordis.234.wiki/notes/353b790c-4dc1-40d7-a15e-76e9df223051>

编号采用三级卢曼编号（如 `VUE3-2.1.3`）：第一位是课程模块，第二位是子模块，第三位才是卡片。编号即身份，不可修改、不可重复。

覆盖等级分四级：`referenced`（注释引用）< `demonstrated`（示例佐证）< `implemented`（真实实现）< `exercised`（有配套 TODO 练习）。Vue3 79 张卡至少在一个项目里有落点；Vue2 69 张卡在两个 Vue2 项目中都有落点（练习版 45 张为 `@todo`）。

### 发布与验收脚本

```bash
node scripts/merge-rids.mjs          # 合并代理回传的 pushed-g*.json → rids.json
node scripts/scan-coverage.mjs       # 扫描四套项目的覆盖标记，更新 coverage.json
node scripts/build-notes.mjs         # 生成索引与覆盖表 Markdown
node scripts/publish-notes.mjs       # 发布/更新两条 note 并加入容器
node scripts/sync-card-metadata.mjs  # 按 coverage.json 回填卡片 metadata
node scripts/verify-members.mjs      # 核对容器成员
node scripts/verify-published.mjs    # 核对 Vue3 79 张卡的线上状态与 1.0 版本
```

凭据从 `~/.dsh/zx-notes/settings.json` 读取（`baseUrl` + `apiKey`），脚本只访问 zx 的 HTTP API。

## 四套教学项目

场景统一为「API 调试台」：纯前端、不登录、不接业务后台，数据存 localStorage，请求发往公开 API。

| 目录 | 端口 | 技术栈 | 说明 |
| --- | --- | --- | --- |
| `starters/vue3-project` | 5175 | 组合式 API + Router 4 + Pinia | 参考版，注释比代码多 |
| `starters/vue3-project-exercises` | 5176 | 同上 | 练习版，51 张卡留 TODO |
| `starters/vue2-project` | 5177 | 选项式 API + Router 3 + Vuex 3 | 参考版 |
| `starters/vue2-project-exercises` | 5178 | 同上 | 练习版，45 张卡留 TODO |

共 10 条路由：工作台、集合列表、集合详情、请求详情、历史、环境变量、设置（常规/数据）、404 兜底。

每套项目都带：

- `docs/stages.md`：练习阶段目标、输入输出、验收标准（练习版为 10 阶段 TODO 路线）。
- `docs/coverage.md`：本项目的逐卡落点表。
- `scripts/check-coverage.mjs`：自检覆盖标记与 TODO 数量。
- 参考版注释固定回答六个问题：这个文件教什么、对应 API 是什么、最小用法、在数据流里起什么作用、常见错误、相关文件与阅读顺序。

```bash
cd starters/vue3-project
npm install      # 首次；本机沙箱需 --ignore-scripts，见 docs/project-spec.md
npm run dev      # http://127.0.0.1:5175/
npm run build
npm run check:coverage
```

## 静态课程站

```bash
npm run build   # 生成 site/
npm run dev     # 构建并启动预览，http://127.0.0.1:4174/
```

课程内容在 `content/courses/`，只有 Vue 2 和 Vue 3 两门；每门课的知识讲解保留，Router/Pinia/Vuex 放进四套完整项目里练。生成器在 `scripts/`。

## 目录

```text
content/
  cards/            卡片目录、正文、rid、覆盖数据
  courses/          静态课程站数据
scripts/            构建、发布、验收脚本
starters/
  vue3-project/                 Vue 3 参考版
  vue3-project-exercises/       Vue 3 练习版
  vue2-project/                 Vue 2 参考版
  vue2-project-exercises/       Vue 2 练习版
docs/
  project-spec.md   细设计：结构、注释规范、标记格式、阶段与验收
site/               静态站生成产物
```

## 与旧内容的关系

旧 `vue` 容器（`5d2f35e1-e071-4021-8a5a-f59b6f5f2ae4`）里的 18 篇笔记是卡片的事实来源，但本次不修改、不删除、不做过渡结构；新容器与它平级。旧的 18 张粗卡也不再作为最终卡片集。

## GitHub Pages

推送 `main` 后，`.github/workflows/pages.yml` 会构建 `site/` 并发布。仓库：<https://github.com/ouuabb/workbook>
