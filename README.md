# Vue 单点练习

每个练习只讲一个知识点，一张线上知识卡只对应一个练习目录。

- 知识内容在 zx 知识卡片里。
- 练习代码在本仓库里，不进数据库，不新建 zx 资源类型。
- 两边只互相放一个稳定链接。
- 不建综合项目、不提供参考答案、不写自动评分测试。
- 每个 active 练习在 `acceptance/` 有一份固定验收单，验收单不放进 zx 数据库。
- 每节课要掌握什么，可以先看 [每节课学到什么](docs/knowledge-index.md) 快速索引。

## 当前进度

| 线 | 状态 | 样板练习 |
| --- | --- | --- |
| `vue3-core` | 已完成 | `setup-function` |
| `pinia` | 已完成 | `pinia-shared-state` |
| `vue-router4` | 已完成 | `install-router-table` |
| `vue2-core` | 已完成 | `vue2-interpolation-text` |
| `vue-router3` | 已完成 | `router3-setup-routes` |
| `vuex` | 已完成 | `vuex-store-basics` |

## 目录

```text
workbook/
  manifest/exercises.json      卡片与练习的唯一映射清单
  tracks/                      六条独立线，每条线一个 package.json
  acceptance/                  每条练习一份固定验收单
  docs/knowledge-index.md      每节课学到什么：按知识卡“概念”段整理的快速索引
  tools/run-exercise.mjs       启动单个练习
  tools/verify-exercises.mjs   校验一对一、链接、验收单、目录和卡片快照
  tools/build-index.mjs        生成 INDEX.md
  tools/build-site.mjs         打包六条线的压缩包并重建站点下载包
  INDEX.md                     按线浏览的纯文本索引，自动生成
```

一个练习长这样：

```text
tracks/vue3-core/stages/01-setup/setup-function/
  README.md
  index.html
  src/main.js
  src/App.vue
```

仓库里的目录名用稳定的 `slug`，不用会变化的卡片编号。发布到 zip 时会在目录名前加两位序号，便于按练习顺序浏览；启动命令仍使用 `slug`。一个练习的所有代码都在自己的目录里，不 import 其它练习的代码。

## 练习说明

一次只做一道题，不要先通读所有知识卡。

1. 每条线先安装一次依赖（见下方“运行”），以后不用重复安装。
2. 打开 `INDEX.md`，按序号从第 1 题开始。
3. 打开这一题的 `README.md`，点“对应线上知识卡”，重点看“最小示例”和“边界与常见错误”。
4. 复制该 README 里的“运行”命令启动本题；每道题只有最后的练习名（slug）不同，完整命令题目 README 已写好。
5. 打开 `src/App.vue`，只改题目要求的 `TODO`，不要改无关文件或增加依赖。
6. 在浏览器按 README 的“自检”验证页面，再用文字回答同一份 README 的“理解题”；验收时再对照 `acceptance/<track>/<slug>.md` 的必过项、约束和理解题。
7. 在终端按 `Ctrl+C` 停掉当前服务，再开始下一题。

想先知道这一节要掌握什么，可以查 [每节课学到什么](docs/knowledge-index.md)；它是按知识卡摘要整理的导读，不替代知识卡正文。

卡住时先重读知识卡的最小示例和常见错误，再请评审者按验收单检查；不要跳过验收直接往下做。

压缩包里的练习目录名前带了两位序号，和 `INDEX.md` 的“序号”对应；启动命令仍使用题目 README 里写好的 slug。

## 运行

每条线只安装一次依赖：

```bash
npm install --prefix tracks/vue3-core
npm install --prefix tracks/vue2-core
npm install --prefix tracks/pinia
npm install --prefix tracks/vue-router4
npm install --prefix tracks/vue-router3
npm install --prefix tracks/vuex
```

在仓库根目录启动单个练习：

```bash
npm run ex -- vue3-core setup-function
npm run ex -- vue2-core vue2-interpolation-text
npm run ex -- pinia pinia-shared-state
npm run ex -- vue-router4 install-router-table
npm run ex -- vue-router3 router3-setup-routes
npm run ex -- vuex vuex-store-basics
```

默认端口是 5173；需要换端口时加 `--port 5174`。

校验与索引：

```bash
npm run verify
npm run index
```

`verify` 默认只检查仓库内部（含每个 active 练习的验收单）；要从快照核对线上卡片，先导出包含卡片 `rid`、`name`、`content`、`metadata` 的 JSON，再执行：

```bash
npm run verify -- --cards /path/to/cards.json
```

快照可以是卡片数组，也可以是 `{ "resources": [...] }`。这一步会核对卡片哈希、卡片侧唯一练习链接和旧项目章节是否清干净。

## 验收与评审

- 验收单位置：`acceptance/<track>/<slug>.md`；格式和校验规则见 [acceptance/README.md](acceptance/README.md)。
- 验收单只描述必过项、理解题和“不检查”，不写完整参考实现；`npm run verify` 会检查格式和覆盖。
- 线上评审技能是 `workbook-review`；评审时使用 DSH 的 `zx_review` 工具只读读取本项目验收单、练习 README、清单卡片身份和线上卡片正文，不修改文件、不评分代做。技能与工具都不把验收单存进 zx 数据库。
- 每个 zip 压缩包也包含该线的 `acceptance/` 验收单和说明。

## 维护规则

1. `manifest/exercises.json` 是唯一映射真源；`cardRid` 是卡片身份，`slug` 是练习身份。
2. 一个 active 练习只能对应一个 active 卡片，一张 active 卡片只能有一个 active 练习。
3. 卡片正文只保留一个 `## 单点练习` 区块，里面只有一个练习链接。
4. 卡片 metadata 的 `project_refs` 只放这一条练习地址；旧的 `starters/`、旧项目名和旧项目章节全部清掉。
5. 练习 README 只有一个对应知识卡链接，不复制卡片正文，也不挂第二张卡。
6. 知识卡改编号或标题：更新清单快照和索引，目录与链接不动。
7. 知识卡改正文：`cardHash` 不一致只提示对应练习，复核后只改这一个练习，再更新哈希。
8. 知识卡删除或废弃：练习标记 `archived`，保留历史；拆分或合并时记录 `replaces` / `replacedBy`，不强行维持已经失效的一对一。
9. 不给知识点开长期分支；只有跨线成批改动才用短期分支，合并后删除。

## 站点与下载包

运行 `npm run build:site` 会在 `site/downloads/` 生成六条线的 zip。每个 zip 是只含该线的迷你仓库：解压后进入对应目录，按 zip 里的 README 运行即可。

GitHub Pages：<https://ouuabb.github.io/workbook/>。推送 `main` 后，`.github/workflows/pages.yml` 会重建索引、打包、校验并发布。
