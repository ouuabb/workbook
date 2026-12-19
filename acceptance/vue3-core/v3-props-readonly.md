# 验收单：v3-props-readonly

- 练习：`vue3-core/stages/07-component-communication/53-v3-props-readonly`
- 知识卡：VUE3-7.1.4 props 是只读的
- 验收版本：1

## 必过项

- [B1] 点击子组件“正常 +1”后，父组件与子组件显示的数字都从 0 变为 1，继续点击继续同步增加。
- [B2] 点击“非法写入 props”后，控制台出现 props 只读/赋值警告，页面数字保持不变。
- [C1] 在 `src/components/CounterView.vue` 中实现 `increment()` 调用 `emit('increment')`、`tryWrite()` 故意执行 `props.count = 1` 用于观察警告；不改 `src/App.vue` 的 `:count="count" @increment="count++"`，不用直接修改 props 的方式实现加一。

## 理解题

- [U1] 为什么子组件做“正常 +1”时必须 emit 通知父组件，而不能自己改 `props.count`？
  - 关键点：props 是父组件状态的只读输入，所有权在父组件；emit 把更新意图交给父组件，由父组件决定如何改自己的状态，保持单向数据流。
- [U2] 点击“非法写入 props”执行 `props.count = 1` 后，为什么页面数字没有改变？
  - 关键点：开发环境对只读 props 写操作给出警告且该赋值不改变父组件状态；子组件只读到父组件传入的原值。

## 不检查

- 页面布局、配色、字体、按钮样式。
- 练习没有要求的其他事件、校验或额外状态。
