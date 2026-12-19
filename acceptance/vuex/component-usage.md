# 验收单：component-usage

- 练习：`vuex/stages/06-components-flow/11-component-usage`
- 知识卡：VUEX-6.1 组件里怎么用 Vuex
- 验收版本：1

## 必过项

- [B1] 页面初始显示昵称为“访客”、问候语为“你好，访客”，模板直接读取 `$store.state.nickname` 显示“访客”。
- [B2] 在输入框修改草稿但未点击“保存到 store”时，页面上的三处昵称和问候语保持不变。
- [B3] 点击“保存到 store”后三处昵称同步更新为输入内容，问候语同步变为“你好，<新昵称>”。
- [C1] 只在 `src/App.vue` 的 TODO 位置补全：`computed` 使用 `...mapState(['nickname'])` 与 `...mapGetters(['greeting'])`；`save` 中调用 `this.$store.commit('SET_NICKNAME', this.draft)`。草稿只保留在组件 `data`，不直接给 `$store.state.nickname` 赋值，不修改 `src/store/index.js`、`src/main.js`，不引入额外依赖。

## 理解题

- [U1] 为什么在输入框修改 `draft` 时，页面上的 store 昵称和问候语不会跟着变？
  - 关键点：`draft` 是组件本地 `data`，与 store 的 `nickname` 是两份数据；输入只改变了本地草稿；只有 `save` 里 commit mutation 才会修改 store state。
- [U2] 为什么点击保存后，`mapState` 显示的昵称、`mapGetters` 的问候语和模板直接读取的 `$store.state.nickname` 会同时更新？
  - 关键点：三处都读取同一个响应式 store state；`SET_NICKNAME` mutation 修改 `state.nickname`；`greeting` getter 依赖 `nickname`，会重新计算；依赖这些值的视图随之重新渲染。
- [U3] 为什么“保存到 store”要通过 `commit('SET_NICKNAME', ...)` 而不是在 `save` 里直接写 `this.$store.state.nickname = this.draft`？
  - 关键点：mutation 是 Vuex 约定的唯一同步状态修改入口；commit 会被 devtools 和订阅记录；直接改 state 绕过追踪，开启严格模式时还会报错。

## 不检查

- 页面布局、配色、字体、输入框和按钮样式。
- 练习没有要求的表单校验、防抖、持久化、路由或额外依赖。
