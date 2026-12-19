# 验收单：v3-refs-parent-avoid

- 练习：`vue3-core/stages/07-component-communication/67-v3-refs-parent-avoid`
- 知识卡：VUE3-7.4.4 $refs 与 $parent 为什么不推荐
- 验收版本：1

## 必过项

- [B1] 先把 `ScrollPanel` 列表向下滚动，再点击“滚动到顶部”后，列表回到顶部（第一行“第 1 行”重新可见）。
- [B2] 点击“读取未暴露字段”后，页面“读取 secret 的结果”显示 `undefined`，不是“内部状态：不应该被父组件直接读取”。
- [C1] 在 `src/components/ScrollPanel.vue` 中只用 `defineExpose({ scrollToTop })` 暴露方法而不暴露 `secret`；在 `src/App.vue` 的 `goTop()` 中通过 `panelRef.value?.scrollToTop()` 调用；不改 `ScrollPanel` 模板与 `secret` 内容，不用 DOM 查询绕开暴露接口。

## 理解题

- [U1] 为什么点击“读取未暴露字段”得到 `undefined`，而不是子组件的 `secret`？
  - 关键点：`<script setup>` 组件默认封闭，`defineExpose` 只公开列出的成员；未暴露的 `secret` 不会出现在父组件拿到的组件公开实例上。
- [U2] 为什么用 `defineExpose` 暴露明确方法，比依赖 `$parent` 或子组件任意内部字段更可控？
  - 关键点：显式接口限定了可调用与可读范围，组件内部实现可自由重构；依赖任意内部字段耦合高、脆弱，且来源不可追踪。

## 不检查

- 页面布局、配色、字体、滚动条样式和平滑滚动的动画过程。
- 练习没有要求的额外暴露方法、滚动态或布局尺寸。
