# 验收单：v3-scoped-style

- 练习：`vue3-core/stages/10-template-and-sfc/79-v3-scoped-style`
- 知识卡：VUE3-10.2.2 scoped 样式
- 验收版本：1

## 必过项

- [B1] 给 `src/App.vue` 的 `<style>` 加上 `scoped` 后，父组件“父组件标签”仍为 crimson，子组件“子组件标签”保持 seagreen，不再被父级 `.tag` 染红。
- [B2] 在同一 scoped 样式中加入 `:deep(.tag) { font-weight: 700; }` 后，子组件标签变粗，父组件标签仍为 crimson。
- [C1] 只在 `src/App.vue` 的 `<style>` 上添加 `scoped` 并补充 `:deep(.tag)` 规则；不修改 `src/ChildPanel.vue` 的样式与 `src/App.vue` 的模板结构。

## 理解题

- [U1] 为什么普通的 `.tag` 规则会污染子组件，而 `<style scoped>` 里的 `.tag` 不会？
  - 关键点：非 scoped 样式是全局 CSS，类选择器匹配页面所有同名元素；scoped 编译时给选择器加当前组件唯一属性选择器，只匹配带该属性的本组件元素。
- [U2] `:deep(.tag)` 为什么能作用到子组件内部的 `.tag` 元素？
  - 关键点：`:deep()` 让选择器后半段不受 scoped 属性限制、可穿透子组件边界；前半段仍带父组件作用域，所以只作用于该父组件子树内的元素。

## 不检查

- 具体色值、字体大小、布局和额外样式装饰。
- 练习没有要求的动态类、CSS 变量或全局样式重构。
