# 验收单：v3-nav-emits

- 练习：`vue3-nav/stages/07-component-communication/12-v3-nav-emits`
- 知识卡：VUE3-7.2 emits：子组件向父组件汇报
- 验收版本：1

## 必过项

- [B1] 初始父组件显示空字符串。
- [B2] 在子组件输入 `vue` 后父组件显示 `vue`。
- [C1] 子组件用 `defineEmits` 声明 `change` 并 `emit("change", draft)`，父组件用 `@change` 监听。

## 理解题

- [U1] 子组件如何向父组件传递输入框的当前值？
  - 关键点：子组件在 input 事件中调用 emit("change", draft)，父组件通过 @change 监听并接收参数。
- [U2] 为什么要用 `defineEmits` 声明事件？
  - 关键点：声明事件让组件对外契约清晰，并避免事件名误落为 attrs 监听器。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
