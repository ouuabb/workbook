# 验收单：vuex-store-basics

- 练习：`vuex/stages/01-basics/01-vuex-store-basics`
- 知识卡：VUEX-1.1 Vuex 是什么
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `count` 为 0、`double` 为 0。
- [B2] 点击“同步 +1（mutation）”后 `count` 立即加 1，`double` 显示当前 `count` 的两倍。
- [B3] 点击“异步 +1（action）”后约 300ms `count` 加 1，`double` 同步变化。
- [C1] 只在 `src/store/index.js` 的 `getters`、`mutations`、`actions` 中补全实现；保留现有 `state`、`Vue.use(Vuex)` 和 `new Vuex.Store` 单例导出，`state.count` 只在 `increment` mutation 中修改，`getters.double` 由 `state.count` 计算，`actions.incrementAsync` 延迟后提交 `increment`。不改 `src/App.vue`、`src/main.js`，不引入额外依赖。

## 理解题

- [U1] 为什么练习要求 `count` 只能通过 `increment` mutation 修改，而不是在 action 或组件里直接改 `state.count`？
  - 关键点：mutation 是修改 state 的唯一同步入口；Vuex 的订阅和 devtools 依靠 mutation 记录状态变化；直接改 state 会绕过记录且破坏单向数据流。
- [U2] `actions.incrementAsync` 和 `mutations.increment` 的分工是什么，为什么把延时放在 action 里？
  - 关键点：mutation 必须同步执行并负责改 state；action 可以包含异步逻辑；action 在延时结束后通过 `commit('increment', ...)` 触发 mutation。
- [U3] 页面上的 `double` 为什么应该写成 getter 而不是在 state 里再维护一份字段？
  - 关键点：getter 是基于 state 的派生值；`count` 变化时会自动重新计算；避免两份状态不同步。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 练习没有要求的模块化 store、持久化、插件、devtools 配置或其他额外功能。
