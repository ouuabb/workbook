# 作用域插槽

对应线上知识卡：[VUE2-8.3 作用域插槽](https://cordis.234.wiki/cards/76d68ebf-0817-4cb6-9b28-0d129dbcbb10)

## 目标

在 `src/components/KeyValueList.vue` 的 `<slot>` 上把行数据与索引暴露给父组件，让父组件用 `v-slot="{ row, index }"` 自定义渲染，同时保留默认后备内容。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-slot-scoped
```

## 任务

1. 打开 `src/components/KeyValueList.vue`，给 `<slot>` 加上 `:row="row"` 和 `:index="index"`。
2. 保留 `<slot>` 里的默认键值对渲染，作为父组件不传插槽时的后备内容。
3. 不要改 `src/App.vue`，观察父组件如何用 `<template v-slot="{ row, index }">` 接收插槽 props。

## 自检

- 第一个列表使用父组件的自定义插槽：每行显示 `#1`、`Content-Type`、`: application/json`，第二行同理且序号为 `#2`。
- 第二个列表没有传插槽内容：显示子组件 `<slot>` 内部的默认后备渲染（`key = value` 形式）。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 作用域插槽的数据方向是什么？为什么 `index` 和 `row` 来自子组件而不是父组件？
- [U2] 如果父组件在插槽里直接修改 `row.value`，会影响谁？需要不可变更新时应该怎么做？

## 你可以先看

- `src/components/KeyValueList.vue` 的 `TODO` 注释。
- `src/App.vue` 中 `v-slot` 的用法。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
