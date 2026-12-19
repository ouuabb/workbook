# 验收单：vue2-props-one-way-flow

- 练习：`vue2-core/stages/04-components/22-vue2-props-one-way-flow`
- 知识卡：VUE2-4.1 props 是什么与单向数据流
- 验收版本：1

## 必过项

- [B1] 子组件每行都有“删除”按钮；点击删除一行后父组件列表减少一项，页面“父组件收到的删除记录”出现被删项的文字（如“第一条”）。
- [B2] 在“父标题”输入框修改文字时，子组件标题实时跟随变化；子组件代码中没有对 `items` 或 `title` 的赋值，控制台无 “Avoid mutating a prop directly” 警告。
- [B3] 子组件点击删除时只调用 `this.$emit('remove', item.id)`，父组件监听 `@remove="removeItem"` 后更新 `items` 与 `removed`，子组件的列表项数量与父组件同步减少。

- [C1] 在 `src/ChildPanel.vue` 中给每行“删除”按钮绑定 `@click="handleRemove(item)"`，`handleRemove(item)` 只执行 `this.$emit('remove', item.id)`，不对 `items` 或 `title` 赋值；保留 `App.vue` 的 props 传递与 `removeItem` 逻辑，不引入额外依赖。

## 理解题

- [U1] 什么是“单向数据流”？子组件想删除一项时为什么不能直接修改 `items`？
  - 关键点：数据通过 props 从父组件流向子组件，子组件只读；数据的拥有者是父组件，子组件直接修改会破坏流向、让数据来源与变更难以追踪；应通过事件把请求交给父组件，由父组件修改数据后再通过 props 流回子组件。
- [U2] 为什么子组件直接给对象/数组 prop 改内容（如 `items.pop()`）也会有问题？Vue 会给出什么提示？
  - 关键点：props 属于父组件，修改对象/数组内部同样是在改父组件的数据，父子状态会不一致且变更不可追踪；Vue 开发环境会对直接修改 prop 发出 “Avoid mutating a prop directly” 警告；正确做法是事件通知父组件。
- [U3] 子组件删除时为什么把 `item.id` 通过 `remove` 事件传给父组件，而不是传整行对象？
  - 关键点：子组件用事件表达“要删除哪一项”的意图，把具体删除逻辑和源数据留在父组件；父组件用 `id` 找到目标、用 `filter` 生成新数组更新 `items`，并把被删项文字记录到 `removed`，职责清晰。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的 `sync` 修饰符、多个子组件协作、状态管理库或额外依赖。
