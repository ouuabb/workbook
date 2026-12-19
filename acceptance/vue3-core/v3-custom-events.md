# 验收单：v3-custom-events

- 练习：`vue3-core/stages/07-component-communication/55-v3-custom-events`
- 知识卡：VUE3-7.2.1 自定义事件是什么
- 验收版本：1

## 必过项

- [B1] 点击子组件“通知父组件 +1”后，父组件 count 从 0 变为 1，子组件显示的 value 同步为 1；继续点击继续增加。
- [B2] 子组件通过 `emit('change', props.value + 1)` 发出的新值被父组件接收到并写回 count。
- [C1] 在 `src/components/Stepper.vue` 中用 `defineEmits` 声明 `change` 事件，`increase()` 中调用 `emit('change', props.value + 1)`；不改 `src/App.vue` 的 `:value="count" @change="count = $event"`，不在子组件内直接修改 `props.value`。

## 理解题

- [U1] 如果去掉父组件的 `@change` 监听，点击子组件按钮后 count 还会变吗？为什么？
  - 关键点：不会变；emit 只是发出事件通知和载荷，父组件不处理就不会更新自己的状态。
- [U2] 为什么由子组件计算新值作为载荷发出，而不是直接修改 `value`？
  - 关键点：子组件只表达“希望变成多少”的意图，状态仍由父组件持有；保持单向数据流，更新来源可追踪。

## 不检查

- 页面布局、配色、字体、按钮样式。
- 练习没有要求的其他事件或载荷字段。
