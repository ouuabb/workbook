# 验收单：v3-props-basics

- 练习：`vue3-core/stages/07-component-communication/50-v3-props-basics`
- 知识卡：VUE3-7.1.1 props 是什么
- 验收版本：1

## 必过项

- [B1] 子组件初始显示标题“重试”和 itemCount 0，与父组件当前 retryCount 一致。
- [B2] 点击父组件“retryCount +1”后，子组件显示的数量同步变为 1，继续点击继续同步。
- [C1] 在 `src/components/GreetingCard.vue` 中用 `defineProps` 声明 `label`（String，默认 `'待实现'`）和 `itemCount`（Number，默认 `0`），只读取 props；不修改 `src/App.vue` 中 `label="重试"` 与 `:item-count="retryCount"` 的传值，不直接给 props 赋值。

## 理解题

- [U1] 为什么父组件点击按钮后，子组件显示的数量会自动变化，而子组件不需要自己监听？
  - 关键点：props 是父组件状态的响应式输入；父组件 retryCount 变化后 prop 更新，子组件读取该 prop 的模板重新渲染。
- [U2] 为什么子组件不能直接修改 `props.itemCount` 来改变数量？
  - 关键点：数据单向流动，props 由父组件拥有；子组件写 props 会触发只读警告且不会更新父组件状态。

## 不检查

- 页面布局、配色、字体、卡片和按钮样式。
- 练习没有要求的子组件内部状态、事件或额外 props。
