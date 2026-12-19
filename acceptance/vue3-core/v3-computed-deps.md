# 验收单：v3-computed-deps

- 练习：`vue3-core/stages/03-computed/27-v3-computed-deps`
- 知识卡：VUE3-3.1.5 computed 的依赖追踪边界
- 验收版本：1

## 必过项

- [B1] 页面初始显示摘要“2 种，共 35 元”。
- [B2] 把第一项数量改成 4 后摘要变为“2 种，共 55 元”。
- [B3] 点击“加一项”后摘要变为“3 种，共 43 元”。
- [C1] 用 `computed(() => items.reduce((sum, item) => sum + item.price * item.qty, 0))` 实现 `total`；用 `computed(() => \`${items.length} 种，共 ${total.value} 元\`)` 实现 `summary`；返回已有的 `items`、`total`、`summary`、`addItem`，不手工给 `total` 或 `summary` 赋值。

## 理解题

- [U1] `total` 和 `summary` 的依赖是如何被收集的？
  - 关键点：computed 的 getter 执行时读取 `items` 的元素与 `price`/`qty` 属性，以及 `items.length` 和 `total.value`，这些读取被当前 effect 追踪为依赖。
- [U2] 为什么修改数量或新增条目后总价和摘要会自动更新？
  - 关键点：`items` 是 reactive 数组，元素属性修改或 `push` 触发依赖使 `total` 失效重算；`summary` 依赖 `items.length` 与 `total`，随后重新计算。

## 不检查

- 页面布局、配色、字体、输入框样式和额外装饰。
- 本练习没有要求的删除、筛选、持久化或额外依赖。
