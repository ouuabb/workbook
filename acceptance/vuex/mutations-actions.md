# 验收单：mutations-actions

- 练习：`vuex/stages/04-mutations-watch/07-mutations-actions`
- 知识卡：VUEX-4.1 mutations 与 actions
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `count` 为 0、异步状态为“空闲”。
- [B2] 点击“同步 +1（mapMutations）”后 `count` 立即加 1。
- [B3] 点击“异步 +2（mapActions）”后状态先变为“等待中…”，约 300ms 后 `count` 加 2 且状态变为“已完成”。
- [C1] 只在 `src/store/index.js` 补全 `mutations.increment` 与 `actions.incrementAsync`：`increment` 同步把 `payload`（默认 1）累加到 `state.count`；`incrementAsync` 返回 Promise，延迟 300ms 后 `commit('increment', payload)`（`payload` 默认 1），不直接修改 state。不修改 `src/App.vue`、`src/main.js` 和 state，不引入额外依赖。

## 理解题

- [U1] 为什么 `increment` mutation 必须同步完成，而 `incrementAsync` 可以返回 Promise 并包含 `setTimeout`？
  - 关键点：mutation 是同步状态变更，devtools 需要在 mutation 前后记录状态快照；异步回调里再提交一次 mutation 才能被追踪；action 可以封装异步流程，完成后通过 `commit` 触发 mutation。
- [U2] 为什么 `incrementAsync` 需要返回 Promise，组件里的 `runAsync` 才能正确把状态从“等待中…”改成“已完成”？
  - 关键点：组件用 `await this.incrementAsync(2)` 等待 action 完成；只有 action 返回的 Promise 在延迟和提交后才 resolve；否则状态会提前变“已完成”，或无法与该次异步操作对齐。
- [U3] 如果 `increment` 写成 `state.count = payload` 而不是累加，点击“同步 +1”和“异步 +2”会出现什么问题？
  - 关键点：mutation 应把变化量累加到现有 state；赋值会丢掉之前的计数；连续点击和异步操作后总计数不再是累计值。

## 不检查

- 页面布局、配色、字体、按钮样式和状态文本的样式。
- 练习没有要求的持久化、取消异步操作、错误处理或额外依赖。
