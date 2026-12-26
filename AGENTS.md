# Workbook 仓库约定

通用工作约束沿用工作区 `AGENTS.md`。本仓库负责九条线共 239 个单点练习（Vue 3 拆为 `vue3-nav` 19 个导航卡组块练习、`vue3-core` 84 个细节卡练习和 `vue3-recitation` 23 个背诵卡练习）、逐题验收单和练习索引导出。

## 知识索引

- 新增或修改一个 active 练习，或者线上知识卡的内容发生变化时，必须先读并遵守 `.agents/skills/workbook-knowledge-index/SKILL.md`，为对应练习更新 `知识索引.md`。
- 知识索引以线上知识卡的整张内容为唯一事实来源，以“概念”部分为主干，并保留卡片其他部分中属于核心结论的关键机制、区别和边界；全部用正向的结论句表达。它不是 README、验收单或知识卡全文的副本。
- 背诵卡线（`vue3-recitation`）例外：它的 `知识索引.md` 就是线上背诵卡正文，保留卡片完整内容，不做提炼改写。
- 每个 active 练习目录只有一个 `知识索引.md`，不要再新增中央汇总 Markdown。
- 知识卡片只读；不要从本仓库修改 zx 线上数据。

## 改完后的校验

```bash
npm run check:knowledge
npm run build:site
npm run verify
```

`npm run build:site` 会重建压缩包和 `site/knowledge.html`。验收单和练习代码改动仍然按既有 `npm run verify` 校验。
