# 验收单：state-getters-actions-refs

- 练习：`pinia/stages/04-state-getters-actions/07-state-getters-actions-refs`
- 知识卡：PINIA-4.1 state、getters、actions 与 storeToRefs
- 验收版本：1

## 必过项

- [B1] 页面初始显示 count：0，double：0。
- [B2] 点击“加一”后页面上的 count 变为 1、double 变为 2，而不是停在 0。
- [C1] 只在 `src/App.vue` 的 TODO 处把直接解构改为用 `storeToRefs(store)` 取出 count 与 double；action 仍通过 `store.increment()` 调用；不修改 `src/stores/counter.js`。

## 理解题

- [U1] 为什么写成 `const { count, double } = store` 后，点击按钮页面仍显示 0？
  - 关键点：直接解构拿到的是当时的普通值或非响应式快照；它断开了与 store 中 state 和 getter 的响应式连接；action 更新的是 store 内部状态，页面读的是旧快照。
- [U2] 为什么 count 与 double 要用 `storeToRefs`，而 increment 直接从 store 调用？
  - 关键点：`storeToRefs` 只把 state 和 getter 转成保持响应式的 ref；action 本身是函数、不参与响应式，`storeToRefs` 不包含 action；直接从 store 调用还能保持其 this 绑定。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习没有要求的额外 action、持久化或插件。
