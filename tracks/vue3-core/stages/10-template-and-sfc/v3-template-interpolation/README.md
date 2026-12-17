# 模板插值

对应线上知识卡：[VUE3-10.1.1 模板插值](https://cordis.234.wiki/cards/9486870c-6227-4032-af67-e55c69ad3c18)

## 目标

在 `src/App.vue` 的模板里用双大括号输出文本与表达式结果，并确认 HTML 标签被当作普通文本转义显示。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-template-interpolation
```

只想换端口时加 `--port 5174`。

## 任务

1. 用插值显示 `path`（当前路径）。
2. 用插值显示 `segments.length`（路径段数）。
3. 用 `{{ raw }}` 原样显示 `raw` 字符串，不要使用 `v-html`。
4. 把链接的 `title="待实现"` 改成 `:title="path"` 绑定。
5. 不修改 `<script setup>` 中的数据与 `computed`。

## 自检

- “当前路径”显示 `/docs/guide`，“路径段数”显示 `2`。
- “原样显示”区域看到字面文本 `<b>未转义</b>`，而不是加粗的“未转义”。
- 检查链接元素，`title` 属性值为 `/docs/guide`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么插值不能直接写在 HTML 的 `title="..."` 属性里，而要写 `:title="path"`？
- [U2] 为什么用 `{{ raw }}` 显示文本，而不是用 `v-html` 渲染用户输入？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
