# 验收单：vue2-attrs-fallthrough

- 练习：`vue2-core/stages/04-components/28-vue2-attrs-fallthrough`
- 知识卡：VUE2-4.7 $attrs 与透传属性
- 验收版本：1

## 必过项

- [B1] 父组件写在 `<MyInput>` 上的 `placeholder="请输入邮箱"` 与 `autocomplete="email"` 出现在内部 `input` 元素上；`focus` 监听器被转发到内部 input，聚焦输入框时父组件“focus 次数”加 1。
- [B2] 父组件传入的 `class="outer"` 不进入 `$attrs`，按 Vue 2 规则合并到子组件根元素（根 `div.row` 同时带有 `row outer`）；内部 `input` 保留自己的 `class="inner"`。
- [B3] 因为 `inheritAttrs: false` 且 `v-bind="$attrs"` 绑在内部 input 上，透传的普通属性（`placeholder`、`autocomplete`）只落在 input 上，不会在外层 `div` 上重复出现。

- [C1] 在 `src/MyInput.vue` 的内部 `input` 上添加 `v-bind="$attrs"` 与 `v-on="$listeners"`，保留 `inheritAttrs: false`、根元素 `div.row` 与内部 `class="inner"`；不改 `App.vue` 的传参与 `onFocus`，不引入额外依赖。

## 理解题

- [U1] `$attrs` 包含哪些属性？`class` 和 `style` 会不会出现在 `$attrs` 里？
  - 关键点：`$attrs` 收集父组件传入但未被声明为 props 的普通属性（如本练习的 `placeholder`、`autocomplete`）；`class` 和 `style` 不进入 `$attrs`；它们是特殊绑定，始终合并作用到组件的根元素上，不会被 `v-bind="$attrs"` 带到内部元素。
- [U2] 父组件的 `@focus="onFocus"` 为什么能作用到内部 input 上？
  - 关键点：写在组件上的 `@focus` 是组件监听器，进入 `$listeners`；内部 input 上的 `v-on="$listeners"` 把这些监听器转发给原生 input，内部 input 聚焦触发原生 focus 事件时调用父组件的 `onFocus`；只写 `v-bind="$attrs"` 不转发监听器。
- [U3] `inheritAttrs: false` 在这里起什么作用？
  - 关键点：关闭“未声明属性自动落到根元素”的默认行为；避免 `$attrs` 中的属性同时出现在外层根 `div` 和内层 input 上造成重复；配合 `v-bind="$attrs"` 手动指定落点为内部 input；不影响 `class`/`style`，它们仍作用于根元素。
- [U4] 如果子组件去掉 `v-on="$listeners"`，聚焦输入框时页面的 focus 次数会怎样？
  - 关键点：`@focus` 监听器留在 `$listeners` 里而没有绑到任何元素上；内部 input 聚焦不会触发组件的 `focus` 监听器；父组件 `focusCount` 保持 0，说明 $listeners 转发是事件透传的关键。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的 `$attrs` 在 `inheritAttrs: true` 时的完整对比、多级透传或额外依赖。
