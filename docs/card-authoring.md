# 卡片写作与入库规范（子任务用）

每张 `knowledge-card` 的 `name` 由目录固定给出，禁止改动编号或标题。正文必须自包含，不依赖旧笔记也能读懂。

## 1. 正文结构

```markdown
## 概念

两到四句：先定义它是什么，再说明它解决什么问题、在什么场景出现。

## 最小示例

```js
// 可运行或可直接放进 SFC 的最小片段，行内注释点出关键 API
```

## 边界与常见错误

- 现象 → 原因 → 正确做法
- 至少 3 条，最多 6 条；优先写真实会踩的坑

## 项目落点

- vue3 参考版 `starters/vue3-project/src/...:符号`：这里用它做了……
- vue3 练习版 `starters/vue3-project-exercises/src/...`：练习阶段 N 要求……
- vue2 对照 `starters/vue2-project/src/...`：Vue 2 对应写法是……
（只写真实存在的落点；路径必须来自 coverage.json）

## 自测

1. 问题一？
2. 问题二？

<details>
<summary>参考答案</summary>

1. 要点……
2. 要点……

</details>
```

要求：
- 概念段不要复述标题，不要写「本文将介绍」。
- 示例必须是最小可理解片段，不要贴整个组件；必要时用 `// ...` 省略无关行。
- 边界与常见错误必须写机制，不只写结论（例：「解构后变量是普通值，读操作不经过 Proxy，依赖收集不到」）。
- 项目落点必须能对应到真实文件与真实代码；Vue 2 项目里 Vue 3 专属 API 要写清对应写法。
- 自测题 2–3 道，答案放在 `<details>` 里。
- 不写 TODO、不写「略」、不写空章节。

## 2. metadata

```json
{
  "project_refs": ["vue-learning-lab/starters/vue3-project/src/..."],
  "coverage_level": "implemented",
  "verification": "四套项目构建通过；覆盖表 vue3-2.1 行"
}
```

- `project_refs`：来自 `content/cards/coverage.json` 中该卡的 `refs`，加 `vue-learning-lab/` 前缀，去重；优先 `impl` / `todo` 所在文件，最多 6 条。若某项目缺失（矩阵为 null），不要编造。
- `coverage_level`：任务单会直接给出，取四套项目最高级。
- `verification`：一句话说明如何验证（构建、覆盖表行、自测）。

## 3. 入库步骤（按顺序，失败即停）

设新容器 rid 为 `211ab532-1c5a-4cb2-ab5e-8c84e605d39d`。

1. 创建资源：
   `POST /api/resources`
   body：`{"type":"knowledge-card","name":"VUE3-x.y 标题","content":"…","public":true,"metadata":{…}}`
   期望 201，记下 `resource.rid`。若 409 表示编号已存在，不要改名绕过，立即停止并报告。
2. 生成 1.0 版本：
   `POST /api/cards/<rid>/versions`，body `{"major":1,"minor":0}`，期望 201。
3. 加入新容器：
   `POST /api/containers/211ab532-1c5a-4cb2-ab5e-8c84e605d39d/members`，body `{"resourceRid":"<rid>"}`，期望 201。
4. 自检（逐张）：
   - `GET /api/resources/<rid>`：`type=knowledge-card`、`public=true`、name 与目录一致、content 含五段、metadata 含 project_refs/coverage_level。
   - `GET /api/cards/<rid>/versions`：至少一条 `1.0`。
   - `GET /api/containers/211ab532-1c5a-4cb2-ab5e-8c84e605d39d/members?limit=200`：能找到该 rid（可最后统一核对一次）。
5. 写结果文件 `vue-learning-lab/content/cards/pushed-batch-<N>.json`：
   ```json
   { "batch": N, "cards": [ { "id": "VUE3-1.1", "rid": "…", "name": "…", "coverage": "implemented", "refs": ["…"] } ] }
   ```

## 4. 禁止

- 不改旧 `vue` 容器、旧 18 张卡、旧索引 `8c07cabd-…`、旧覆盖表 `bbe96069-…`。
- 不修改 `content/cards/catalog.json` 的编号与标题。
- 不把多张卡合并成一张，不新增目录外编号。
- 不在回复里贴卡片全文；只报数量、rid 与异常。
