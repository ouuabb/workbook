# 验收单：vue2-props-type-validation

- 练习：`vue2-core/stages/04-components/23-vue2-props-type-validation`
- 知识卡：VUE2-4.2 props 的声明、类型与校验
- 验收版本：1

## 必过项

- [B1] `MyInput` 以对象形式声明 `label`、`value`、`count` 三个 props（含 `type`、默认值与 `count` 的偶数 `validator`）；页面初始标签显示“用户名”、`count = 2`。
- [B2] 在输入框输入内容时，父组件 `name` 与页面“父组件 name：…”同步变化，输入框内容与父组件值一致。
- [B3] 勾选“传入非法 count”后实际传值变为字符串 `two`，开发环境控制台出现 prop 类型校验警告，页面仍正常渲染；把父组件 `count` 改为奇数时 `validator` 警告出现，页面仍渲染。

- [C1] 在 `src/MyInput.vue` 中用对象形式声明 `label`（String，默认“用户名”）、`value`（String，默认空串）、`count`（Number，默认 0，`validator` 判断 `v % 2 === 0`），并在 `onInput` 中调用 `this.$emit('input', event.target.value)`；不改 `App.vue` 的 `passedCount` 与传参逻辑，不引入额外依赖。

## 理解题

- [U1] props 对象声明里的 `type`、`default`、`validator` 分别起什么作用？
  - 关键点：`type` 声明期望的数据类型，传入类型不符时开发环境给出警告；`default` 在父组件未传该 prop 时提供默认值；`validator` 接收传入值并返回布尔值，返回 `false` 时开发环境警告；这些检查主要面向开发期契约，不会中断渲染。
- [U2] 子组件输入后父组件的 `name` 为什么能同步更新？
  - 关键点：父组件使用 `v-model="name"`，等价于向子组件传 `value` 并监听 `input`；子组件在原生 `input` 事件里通过 `this.$emit('input', event.target.value)` 把新值交给父组件；父组件更新 `name` 后通过 `value` prop 回流，形成闭环。
- [U3] 传入非法 `count`（字符串 `two` 或奇数）时为什么页面还能继续渲染？
  - 关键点：Vue 的 props 校验只在开发环境打印警告，不会抛出异常终止组件创建或更新；非法值仍会作为 prop 传入并使用（例如 `count` 显示 `two`），所以页面可见但控制台有提示。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的自定义校验错误 UI、异步校验、表单库或额外依赖。
