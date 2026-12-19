# 验收单：getters-derived-state

- 练习：`vuex/stages/03-getters-modules/05-getters-derived-state`
- 知识卡：VUEX-3.1 getters 与派生状态
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `total` 为 2、`completedCount` 为 1、`remaining` 为 1。
- [B2] 点击“添加未完成任务”后 `total` 加 1、`remaining` 加 1，`completedCount` 不变。
- [B3] 点击任意任务的“切换”后 `completedCount` 与 `remaining` 同步此消彼长，`total` 不变。
- [C1] 只在 `src/store/index.js` 的 `getters` TODO 位置补全 `total`、`completedCount`、`remaining`；`total` 和 `completedCount` 从 `state.todos` 计算，`remaining` 通过 `getters.completedCount` 计算而不是重复过滤 `state.todos`。不修改 `src/App.vue`、`src/main.js`、state 和 mutations，不引入额外依赖。

## 理解题

- [U1] 为什么 `remaining` 应该定义成 getter，而不是在每次 mutation 里手动维护 state 里的一个字段？
  - 关键点：`remaining` 是可由 `total` 与 `completedCount` 推导出的派生状态；放在 getter 中只依赖源 state；源 state 变化时自动重新计算，避免两份状态不一致。
- [U2] `remaining` 写成 `getters.completedCount` 依赖和写成 `state.todos.filter(...)` 重新计算，在机制上有什么区别？
  - 关键点：getter 的第二个参数是 `getters`，可以组合其它 getter；依赖 `completedCount` 后只维护一份“已完成数量”的逻辑；两者都会随响应式依赖更新，但复用 getter 能避免重复实现同一派生规则。
- [U3] 点击“添加未完成任务”后，为什么 `remaining` 会变而 `completedCount` 不变？
  - 关键点：`ADD_TODO` 向 `todos` 追加 `done: false` 的任务；`total` 与 `remaining` 的计算依赖 `todos` 长度和未完成数量；`completedCount` 只统计 `done: true` 的任务。

## 不检查

- 页面布局、配色、字体、按钮和列表样式。
- 练习没有要求的 action、模块拆分、持久化或额外依赖。
