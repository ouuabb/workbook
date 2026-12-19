# 验收单：v3-template-interpolation

- 练习：`vue3-core/stages/10-template-and-sfc/76-v3-template-interpolation`
- 知识卡：VUE3-10.1.1 模板插值
- 验收版本：1

## 必过项

- [B1] “当前路径”显示 `/docs/guide`，“路径段数”显示 `2`。
- [B2] “原样显示”区域显示字面文本 `<b>未转义</b>`，标签作为文本可见而不是被渲染成加粗文本。
- [B3] 链接元素的 `title` 属性值为 `/docs/guide`。
- [C1] 只在 `src/App.vue` 模板的 TODO 处用双大括号插值显示 `path`、`segments.length`、`raw`，并把链接写成 `:title="path"`；不使用 `v-html`，不修改 `<script setup>` 中的数据与 `computed`。

## 理解题

- [U1] 为什么插值不能直接写在 HTML 的 `title="..."` 属性里，而要写 `:title="path"`？
  - 关键点：`{{ }}` 只在模板文本插值位置被解析，普通属性值里不会求值；要动态绑定属性需用 `v-bind` 简写 `:` 传递表达式。
- [U2] 为什么用 `{{ raw }}` 显示文本，而不是用 `v-html` 渲染用户输入？
  - 关键点：插值按纯文本转义输出，防止 HTML 注入/XSS；`v-html` 会把字符串解析成真实 HTML，渲染用户输入有安全风险。

## 不检查

- 页面布局、配色、字体、链接样式和跳转行为。
- 练习没有要求的额外格式化函数或富文本处理。
