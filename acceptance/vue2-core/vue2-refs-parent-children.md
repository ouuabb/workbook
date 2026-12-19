# 验收单：vue2-refs-parent-children

- 练习：`vue2-core/stages/04-components/30-vue2-refs-parent-children`
- 知识卡：VUE2-4.9 $refs 与 $parent/$children
- 验收版本：1

## 必过项

- [B1] 点击“聚焦”按钮后子组件输入框获得焦点，“最后一次操作”显示“聚焦”。
- [B2] 点击“全选”按钮后子组件输入框获得焦点且文本被全选，“最后一次操作”显示“全选”。
- [B3] 在输入框修改内容时父组件 `url` 与输入框值同步（`v-model` 生效）；初始 `url` 为 `https://example.com/docs/getting-started`。

- [C1] 在 `src/App.vue` 的 `focusInput` 中调用 `this.$refs.urlInput.focus()`，在 `selectInput` 中调用 `this.$refs.urlInput.select()`，并更新 `lastAction`；保留 `MyInput.vue` 暴露的 `focus()`/`select()` 与内部 `ref="input"`，不改为直接访问 `this.$refs.urlInput.$refs.input`，不改模板与 `data`，不引入额外依赖。

## 理解题

- [U1] 为什么父组件应调用 `this.$refs.urlInput.focus()`，而不是直接写 `this.$refs.urlInput.$refs.input.focus()`？
  - 关键点：`$refs` 不是响应式的、且子组件内部 ref 属于私有实现；父组件直接穿透访问内部 `$refs.input` 破坏封装，子组件内部结构一改父组件就失效；由子组件暴露 `focus()`/`select()` 方法，父组件只依赖公开接口，职责更清晰。
- [U2] `this.$refs.urlInput` 在什么时候才可用？为什么不能在 `created` 里直接调用？
  - 关键点：ref 在组件挂载完成后才被填充；`created` 阶段 DOM 尚未挂载，`$refs.urlInput` 还未指向子组件实例（为 `undefined`）；`mounted` 之后才能访问；本练习通过按钮点击在挂载后调用，时机正确。
- [U3] 子组件里的 `focus()` 与 `select()` 是如何操作到真正的 input 元素的？
  - 关键点：子组件模板给原生 input 标了 `ref="input"`，子组件通过 `this.$refs.input` 拿到 DOM 元素；`focus()` 调用元素聚焦；`select()` 先聚焦再调用原生 `select()` 全选文本；内部 ref 细节封装在子组件内部。
- [U4] `$refs` 为什么不适合直接用在模板表达式或 `computed` 中做响应式数据？
  - 关键点：`$refs` 不是响应式对象，不会被 Vue 追踪依赖；在模板/computed 中读取它不会随组件挂载或变化自动更新，可能拿到旧值或 `undefined`；更适合在事件处理或 `mounted` 后按需访问。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的 `$parent`/`$children` 遍历、组件通信重构、Element UI 等第三方库或额外依赖。
