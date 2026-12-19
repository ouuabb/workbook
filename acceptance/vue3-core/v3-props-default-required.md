# 验收单：v3-props-default-required

- 练习：`vue3-core/stages/07-component-communication/54-v3-props-default-required`
- 知识卡：VUE3-7.1.5 props 的默认值与必填
- 验收版本：1

## 必过项

- [B1] 完整传参实例显示 title“完整传参”、tone“accent”、两行 rows，并应用 dense 样式（内边距更紧凑）。
- [B2] 漏传 title 的实例在控制台出现 missing required prop `title` 的警告，页面仍可渲染。
- [B3] 只传 title 的实例显示 title“使用默认值”、tone 为 `default`、dense 为 `false`，rows 为空（显示“rows 为空。”）。
- [C1] 在 `src/components/InfoPanel.vue` 中用对象写法声明 props：`title` 为 required 的 String，`tone` 默认 `'default'`，`rows` 默认工厂 `() => []`，`dense` 为 Boolean 默认 `false`；不改 `src/App.vue` 中三个实例的传参。

## 理解题

- [U1] 为什么漏传必填的 `title` 时页面仍能渲染，但控制台出现警告？
  - 关键点：缺失必填 prop 只在开发环境产生警告，不阻止渲染；运行时该值为 undefined，模板做了回退显示。
- [U2] 为什么 `rows` 的默认值要用工厂函数，而 `dense` 可以直接默认 `false`？
  - 关键点：数组/对象默认值必须用工厂函数为每个实例创建独立引用；布尔等原始值可直接给默认值，避免未传时得到 undefined。

## 不检查

- 页面布局、配色、字体、卡片样式和 dense 的具体内边距数值。
- 练习没有要求的其他 props 或校验规则。
