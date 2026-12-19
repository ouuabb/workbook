# 验收单：vue2-ref-encapsulation-boundary

- 练习：`vue2-core/stages/06-refs/41-vue2-ref-encapsulation-boundary`
- 知识卡：VUE2-6.3 ref 的封装边界与替代方案
- 验收版本：1

## 必过项

- [B1] 点击“聚焦”后输入框获得焦点，“最后一次操作”更新；点击“全选”后输入框获得焦点并选中当前关键字。
- [B2] 点击“清空”后输入框内容被清空，页面“关键字”显示“（空）”，“最后一次操作”更新；之后仍可聚焦或继续输入。
- [C1] 父组件 `App.vue` 只调用 `this.$refs.search.focus()`、`select()`、`clear()` 这类语义方法，代码中不出现 `this.$refs.search.$refs`，也不直接改子组件内部 data；在 `MyInput.vue` 中补充 `clear()`，通过 `this.$emit('input', '')` 清空，保留内部 `ref="input"`；不改其他文件。

## 理解题

- [U1] 为什么父组件调用 `this.$refs.search.focus()` 比调用 `this.$refs.search.$refs.input.focus()` 更符合封装边界？
  - 关键点：前者只依赖子组件公开的语义方法，不关心子组件内部 DOM 结构和 ref 命名；后者穿透到子组件内部 ref，子组件重构或改结构就会破坏父组件。
- [U2] `MyInput.vue` 的 `clear()` 为什么要通过 `this.$emit('input', '')` 通知父组件，而不是直接修改 `value`？
  - 关键点：`value` 是 prop，遵循单向数据流，子组件不能直接改父组件传入的 prop；`v-model` 在自定义组件上监听 `input` 事件并更新父组件数据，`clear()` 发出事件让父组件把 `keyword` 设为空，保证唯一数据源。

## 不检查

- 页面布局、配色、字体、输入框和按钮样式。
- “最后一次操作”的具体文案，只要不是初始的“暂无”。
