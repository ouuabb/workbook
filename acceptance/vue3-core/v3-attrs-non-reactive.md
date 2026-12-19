# 验收单：v3-attrs-non-reactive

- 练习：`vue3-core/stages/07-component-communication/61-v3-attrs-non-reactive`
- 知识卡：VUE3-7.3.4 $attrs 为什么不是响应式
- 验收版本：1

## 必过项

- [B1] 将 `staleSize` 改为 `computed(() => attrs.size)` 且 `size` 尚未声明为 prop 时，点击“切换 size”后 computed 读数保持旧值，而模板直接读取的 `attrs.size` 会变化。
- [B2] 再把 `size` 声明为 prop、让 computed 改为读取 `props.size` 后，切换 `size` 时 computed 读数与模板读数都同步变化。
- [C1] 在 `src/components/SizeProbe.vue` 中按步骤实现对照：先用 `useAttrs` 的 `attrs.size` 放进 `computed` 观察不更新，再声明 `size` prop（String，默认 `'md'`）并让 computed 读取 `props.size`；不改 `src/App.vue` 中 `:size="size"` 的传入与切换逻辑。

## 理解题

- [U1] 为什么把 `attrs.size` 放进 `computed` 后，`size` 变了 computed 读数却不更新？
  - 关键点：`attrs` 不是响应式对象，computed 不会从中收集依赖；没有依赖变化时不会重新计算。
- [U2] 为什么声明成 prop 后让 computed 读取 `props.size` 就能随父组件更新？
  - 关键点：props 是响应式（浅只读）的；computed 读取 `props.size` 会收集响应式依赖，父组件更新 `size` 时触发重算。

## 不检查

- 页面布局、配色、字体和卡片样式。
- 练习没有要求的其他 `$attrs` 用法、深度响应式或额外开关。
