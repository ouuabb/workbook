# 验收单：vue2-component-v-model

- 练习：`vue2-core/stages/04-components/27-vue2-component-v-model`
- 知识卡：VUE2-4.6 组件上的 v-model
- 验收版本：1

## 必过项

- [B1] 在子组件输入框输入内容后，父组件“父组件 name”与“镜像”文字同步更新为新内容；清空输入时镜像显示“（空）”。
- [B2] 点击“重置”按钮后输入框内容、父组件 `name` 与镜像文字都恢复为初始值 `Vue 2`。
- [B3] 父组件只写 `<MyInput v-model="name" />` 即可实现双向同步，子组件不需要声明 `model` 选项，输入时通过 `$emit('input', ...)` 回传值。

- [C1] 在 `src/MyInput.vue` 的 `onInput` 中执行 `this.$emit('input', event.target.value)`，保留 `props.value` 声明与模板 `:value="value"` 绑定；不需要声明 `model` 选项，不改 `App.vue` 的 `v-model`、重置逻辑与 `data` 初值，不引入额外依赖。

## 理解题

- [U1] 组件上的 `v-model` 默认等价于什么写法？
  - 关键点：默认等价于给子组件传 `:value="name"` 并监听 `@input="name = $event"`；子组件接收 `value` prop，在输入时用 `input` 事件把新值回传，父组件更新 `name` 后通过 prop 重新流回子组件。
- [U2] 如果子组件把 `model` 选项改成 `{ prop: 'text', event: 'change' }`，父组件为什么仍然可以直接写 `v-model`？
  - 关键点：父组件的 `v-model` 在编译时会读取子组件的 `model` 配置，决定绑定哪个 prop、监听哪个事件；配置改成 `prop: 'text'`、`event: 'change'` 后会自动生成 `:text` 与 `@change`，父组件模板无需改动；本练习保持默认 `value`/`input`，父组件不用写 `model` 配置。
- [U3] 子组件里 `:value="value"` 和 `@input="onInput"` 分别承担什么职责？为什么不能只写其中一个？
  - 关键点：`:value` 把父组件的值单向传进输入框，保证重置或父组件更新时输入框内容同步；`@input` 监听用户输入并把 `event.target.value` 通过 `$emit('input')` 交回父组件，负责反向回传；缺少 `:value` 父组件重置时输入框不更新，缺少 `@input` 子组件改动无法同步到父组件。
- [U4] 直接修改 `value` prop 实现同步为什么不可取？
  - 关键点：prop 属于父组件、对子组件只读；直接改 `value` 会触发 Vue 的 prop 修改警告并破坏单向数据流；正确路径是子组件 `$emit('input')`，由父组件更新 `name` 再通过 `value` 流回子组件。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的 `.sync`、多个 v-model、自定义 `model` 事件切换或额外依赖。
