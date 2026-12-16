# 验收单：v3-ref-in-reactive

- 练习：`vue3-core/stages/02-reactivity/v3-ref-in-reactive`
- 知识卡：VUE3-2.1.5 ref 在 reactive 里自动解包
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `seq：0，items：0`。
- [B2] 点击“下一步”后 `seq` 递增；点击“加项”后 `items` 数量递增。
- [C1] 把 `state` 里的 `seq` 初始化为 `ref(0)`，`next` 中直接写 `state.seq += 1`（不写 `state.seq.value`），保留 `addItem` 不变，不整体替换 `state`。

## 理解题

- [U1] `state.seq` 实际上还是 `ref` 吗？为什么可以直接对它加 1？
  - 关键点：储存的仍是 ref，但 ref 作为 `reactive` 对象属性被访问时会自动解包；代理转发读写时等价于操作 `.value`，所以可直接当数值加减。
- [U2] 为什么 `addItem` 里 `state.items.push('item')` 也能触发页面更新？
  - 关键点：`reactive` 对嵌套数组做深层代理；`push` 触发数组变更追踪，模板读取 `items.length` 的依赖被通知。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他状态字段或额外依赖。
