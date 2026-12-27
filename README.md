# Workbook 单点练习

每个练习只讲一个知识点，一张线上知识卡只对应一个练习目录。

- 知识内容在 zx 知识卡片里。
- 练习代码在本仓库里，不进数据库，不新建 zx 资源类型。
- 两边只互相放一个稳定链接。
- 不建综合项目、不提供参考答案、不写自动评分测试。
- 每个 active 练习在 `acceptance/` 有一份固定验收单，验收单不放进 zx 数据库。
- 每节课要掌握什么，先看本题目录的 `知识索引.md`；全部九条线的结论汇总在 [知识点索引](https://ouuabb.github.io/workbook/knowledge.html)。
- Vue 3 分为三条线：`vue3-nav` 是 19 个导航卡组块练习（`v3-nav-*`），先练整族写法；`vue3-core` 是 84 个细节卡单点练习，按章节补全机制与边界；`vue3-recitation` 是 23 个背诵卡单点练习，覆盖副作用、setup、响应式、计算属性、侦听器、生命周期、组件通信、模板语法、单文件组件与 Vite、内置组件和响应式原理等知识块。

## 当前进度

| 线 | 状态 | 样板练习 |
| --- | --- | --- |
| `vue3-nav` | 已完成 | `v3-nav-setup` |
| `vue3-core` | 已完成 | `setup-function` |
| `vue3-recitation` | 已完成 | `side-effects` |
| `pinia` | 已完成 | `pinia-shared-state` |
| `vue-router4` | 已完成 | `install-router-table` |
| `vue2-core` | 已完成 | `vue2-interpolation-text` |
| `vue-router3` | 已完成 | `router3-setup-routes` |
| `vuex` | 已完成 | `vuex-store-basics` |
| `javascript` | 进行中 | `switch-usage` |

## 目录

```text
workbook/
  .agents/skills/workbook-knowledge-index/SKILL.md  知识索引的写作与维护规范
  manifest/exercises.json      卡片与练习的唯一映射清单
  tracks/                      九条独立线，每条线一个 package.json；每个练习含 知识索引.md、README.md 和 理解题.md
  acceptance/                  每条练习一份固定验收单
  tools/run-exercise.mjs       启动单个练习
  tools/verify-exercises.mjs   校验一对一、链接、验收单、目录和卡片快照
  tools/knowledge-index-lib.mjs 知识索引的解析、校验和页面渲染
  tools/check-knowledge-index.mjs 校验全部练习的知识索引
  tools/build-knowledge-page.mjs 生成知识点索引页
  tools/build-index.mjs        生成 INDEX.md
  tools/build-site.mjs         打包各条线的压缩包并重建知识点索引页
  INDEX.md                     按线浏览的纯文本索引，自动生成
  site/knowledge.html          按九条线汇总的知识点索引页，自动生成
  workbench/                   本地练习工作台（额外练习方式，不影响现有命令）
```

一个练习长这样：

```text
tracks/vue3-core/stages/01-setup/setup-function/
  知识索引.md
  README.md
  理解题.md
  index.html
  src/main.js
  src/App.vue
```

仓库里的练习目录名带两位序号前缀，例如 `01-setup-function`，便于按练习顺序浏览；`slug`（如 `setup-function`）是稳定的练习身份，启动命令仍使用 `slug`，不随目录前缀变化。一个练习的所有代码都在自己的目录里，不 import 其它练习的代码。

## 练习说明

一次只做一道题，不要先通读所有知识卡。

1. 每条线先安装一次依赖（见下方“运行”），以后不用重复安装。
2. 打开 `INDEX.md`，按序号从第 1 题开始。
3. 打开这一题的 `知识索引.md`，背下本节的核心结论；再打开同一目录的 `README.md`，点“对应线上知识卡”，重点看“最小示例”和“边界与常见错误”。
4. 复制该 README 里的“运行”命令启动本题；每道题只有最后的练习名（slug）不同，完整命令题目 README 已写好。
5. 打开本题 README 列出的 `TODO` 文件，只改题目要求的部分，不要改无关文件或增加依赖。
6. 在浏览器按 README 的“自检”验证页面，再用文字回答同目录 `理解题.md` 里的理解题；验收时再对照 `acceptance/<track>/<slug>.md` 的必过项、约束和理解题。
7. 在终端按 `Ctrl+C` 停掉当前服务，再开始下一题。

每个练习目录里的 `知识索引.md` 是这一节的主干结论，只用来背诵和复习；知识卡正文和练习说明仍以线上卡片与 README 为准。

## 知识索引

- 每个 active 练习目录有一份 `知识索引.md`，保留从线上知识卡“概念”部分提炼的核心结论，并纳入其他部分中属于主干的关键机制、区别和边界；全部用正向结论句表达，通常 3～6 条，按卡片复杂度决定。
- `vue3-recitation` 背诵卡线例外：它的 `知识索引.md` 直接保留线上背诵卡正文，不做提炼改写，改卡后按卡片当前正文整体同步。
- 汇总页是 [知识点索引](https://ouuabb.github.io/workbook/knowledge.html)，按九条线展示全部结论；页面完全由各练习的 `知识索引.md` 生成。
- 规范在 [.agents/skills/workbook-knowledge-index/SKILL.md](.agents/skills/workbook-knowledge-index/SKILL.md)；新增或修改练习时先按它写。
- 检查：`npm run check:knowledge`；生成页面：`npm run build:knowledge`；整站构建会顺带生成页面。

卡住时先重读知识卡的最小示例和常见错误，再请评审者按验收单检查；不要跳过验收直接往下做。

压缩包里的练习目录名沿用了仓库中的两位序号前缀，和 `INDEX.md` 的“序号”对应；启动命令仍使用题目 README 里写好的 slug。

## 运行

每条线只安装一次依赖：

```bash
npm install --prefix tracks/vue3-nav
npm install --prefix tracks/vue3-core
npm install --prefix tracks/vue3-recitation
npm install --prefix tracks/vue2-core
npm install --prefix tracks/pinia
npm install --prefix tracks/vue-router4
npm install --prefix tracks/vue-router3
npm install --prefix tracks/vuex
npm install --prefix tracks/javascript
```

在仓库根目录启动单个练习：

```bash
npm run ex -- vue3-nav v3-nav-setup
npm run ex -- vue3-core setup-function
npm run ex -- vue3-recitation side-effects
npm run ex -- vue2-core vue2-interpolation-text
npm run ex -- pinia pinia-shared-state
npm run ex -- vue-router4 install-router-table
npm run ex -- vue-router3 router3-setup-routes
npm run ex -- vuex vuex-store-basics
npm run ex -- javascript switch-usage
```

默认端口是 5173；需要换端口时加 `--port 5174`。

校验与索引：

```bash
npm run verify
npm run check:knowledge
npm run build:knowledge
npm run index
```

`verify` 默认只检查仓库内部（含每个 active 练习的验收单和 `理解题.md`）；要从快照核对线上卡片，先导出包含卡片 `rid`、`name`、`content`、`metadata` 的 JSON，再执行：

```bash
npm run verify -- --cards /path/to/cards.json
```

快照可以是卡片数组，也可以是 `{ "resources": [...] }`。这一步会核对卡片哈希、卡片侧唯一练习链接和旧项目章节是否清干净。

## 本地工作台（可选）

原有 `npm run ex` 的单题运行方式保持不变；工作台只是多一种本地练习方式，代码仍直接改仓库里的真实文件。工作台需要 Node.js 18 或更高版本。

第一次使用工作台前，在仓库根目录安装一次工作台自己的依赖：

```bash
npm install --prefix workbench
```

然后启动：

```bash
npm run workbench
```

打开终端输出的 `http://127.0.0.1:6173/` 即可。要换端口：

```bash
npm run workbench -- --port 6174
```

要使用“智能讲解”，按 [workbench/README.md](workbench/README.md) 的“新电脑首次使用”准备本机配置：把 `workbench/config.example.json` 复制到仓库外的 `~/.workbook-workbench/config.json`（Windows 为 `%USERPROFILE%\.workbook-workbench\config.json`），填入自己的模型接口和 zx 只读 Key。真实 Key 只放在本机配置或环境变量里，不要提交到 Git；仓库里的模板只含占位符。

工作台提供：

- 首页就是完整的练习汇总页：不分开左右栏，只列九条线的练习数与进度；点一条线进入这条线自己的索引页，里面按阶段列出全部练习；
- 汇总页顶部可以搜索九条线的全部练习；
- 点练习后进入工作区：顶部有位置、“选题”、进度，以及“编辑 / 文档 / 预览”页签，文档页签内再分知识索引、README、理解题、验收单；
- 点“选题”打开可搜索、按线筛选的练习列表，直接跳到任意一题，不按顺序翻页；
- 编辑时实时自动保存；切换文件、切换练习或返回索引时会等待当前修改保存完成，保存失败会留在当前题；
- 面包屑里的 Workbook 回到首页，线名进入该线索引页；
- 当前练习的 README、理解题在文档页签中展示；理解题可直接点“编辑”切到编辑页签修改，README、知识索引、验收单只读展示；
- 当前练习 `index.html`、`理解题.md` 与 `src/` 文件的编辑和自动保存（`Ctrl+S` 可手动触发）；
- 进入练习时会自动启动当前练习的 Vite 预览，点“预览”页签查看；运行前会先保存未保存的修改，保存后由 Vite 热更新；预览页签带控制台，显示页面内的 console 输出和运行时错误；
- “讲解”侧栏需要先配置模型接口和 zx 接口；配置、可选参数和新电脑上手步骤见 [workbench/README.md](workbench/README.md)。
- 练习进度和步骤保存在本机服务的 `~/.workbook-workbench/state.json`，不写回仓库。

预览仍然使用各条线自己的 `node_modules`，所以需要先按上面的“运行”部分安装对应线的依赖。工作台只监听 `127.0.0.1`，不会部署到 GitHub Pages；`workbench/dist` 是构建物，不提交。

## 验收与评审

- 验收单位置：`acceptance/<track>/<slug>.md`；格式和校验规则见 [acceptance/README.md](acceptance/README.md)。
- 验收单只描述必过项、理解题和“不检查”，不写完整参考实现；`npm run verify` 会检查格式和覆盖。
- 普通单点练习的线上评审技能是 `zx-card-single-review`，导航卡整套材料的线上评审技能是 `zx-card-nav-review`；评审时使用 DSH 的 `zx_review` 工具只读读取本项目验收单、理解题、练习 README、清单卡片身份和线上卡片正文，不修改文件、不评分代做。技能与工具都不把验收单存进 zx 数据库。
- 每个 zip 压缩包也包含该线的 `acceptance/` 验收单和说明。

## 维护规则

1. `manifest/exercises.json` 是唯一映射真源；`cardRid` 是卡片身份，`slug` 是练习身份。
2. 一个 active 练习只能对应一个 active 卡片，一张 active 卡片只能有一个 active 练习。
3. 卡片正文只保留一个 `## 单点练习` 区块，里面只有一个练习链接。
4. 卡片 metadata 的 `project_refs` 只放这一条练习地址；旧的 `starters/`、旧项目名和旧项目章节全部清掉。
5. 练习 README 只有一个对应知识卡链接，不复制卡片正文，也不挂第二张卡；理解题放在同目录的 `理解题.md`，README 的“## 理解题”只保留指向它的链接。
6. 新增或修改 active 练习，或者知识卡内容变化：先读 `.agents/skills/workbook-knowledge-index/SKILL.md`，同步更新该练习的 `知识索引.md`。
7. 知识卡改编号或标题：同步更新清单快照、对应 `知识索引.md` 的标题和索引，目录与链接不动。
8. 知识卡改正文：`cardHash` 不一致只提示对应练习，复核后只改这一个练习，再更新哈希。
9. 知识卡删除或废弃：练习标记 `archived`，保留历史；拆分或合并时记录 `replaces` / `replacedBy`，不强行维持已经失效的一对一。
10. 不给知识点开长期分支；只有跨线成批改动才用短期分支，合并后删除。

## 站点与下载包

运行 `npm run build:site` 会在 `site/downloads/` 生成各条线的 zip，并重新生成 `site/knowledge.html`。每个 zip 是只含该线的迷你仓库：解压后进入对应目录，按 zip 里的 README 运行即可。

GitHub Pages：<https://ouuabb.github.io/workbook/>。推送 `main` 后，`.github/workflows/pages.yml` 会重建索引、打包、校验并发布。
