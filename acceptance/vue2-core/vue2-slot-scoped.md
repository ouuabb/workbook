# 验收单：vue2-slot-scoped

- 练习：`vue2-core/stages/08-slots-dynamic/48-vue2-slot-scoped`
- 知识卡：VUE2-8.3 作用域插槽
- 验收版本：1

## 必过项

- [B1] 第一个列表（自定义行渲染）每行显示 `#1`、`Content-Type`、`: application/json`，第二行显示 `#2`、`Authorization`、`: Bearer ***`。
- [B2] 第二个列表（使用后备内容）不显示 `#n` 自定义形式，而是显示子组件后备渲染的 `key = value` 形式：`Content-Type = application/json` 与 `Authorization = Bearer ***`。
- [C1] 只在 `src/components/KeyValueList.vue` 的模板 TODO 处给 `<slot>` 绑定 `:row="row"` 和 `:index="index"`，并保留其内部默认后备内容；不改 `App.vue`、入口和样式。

## 理解题

- [U1] 作用域插槽的数据方向是什么？为什么 `index` 和 `row` 来自子组件而不是父组件？
  - 关键点：数据方向是子组件通过 `<slot>` 上的属性（插槽 props）传给父组件提供的插槽内容，父组件用 `v-slot="{ row, index }"` 接收；`row` 来自子组件 `v-for="(row, index) in items"`，`index` 是子组件遍历时的索引，所以由子组件提供。
- [U2] 如果父组件在插槽里直接修改 `row.value`，会影响谁？需要不可变更新时应该怎么做？
  - 关键点：`row` 是子组件 `items` 中元素的引用，直接修改会改动子组件数据（并影响共享同一对象的其他视图），违反单向数据流；应通过事件通知数据所有者更新，或用新对象替换数组项而不是原地修改。

## 不检查

- 页面布局、配色、字体、标签和列表样式。
- 子组件 `props` 校验之外的数据结构或额外插槽。
