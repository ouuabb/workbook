# 验收单：getter-args-watch-subscribe

- 练习：`vuex/stages/04-mutations-watch/08-getter-args-watch-subscribe`
- 知识卡：VUEX-4.2 getters 传参、依赖与缓存；store.watch/subscribe/subscribeAction
- 验收版本：1

## 必过项

- [B1] 页面初始显示商品数量 1、`byId(1)` 结果为“苹果”、watch 观察到的数量为 0、最近一次 action 为“无”。
- [B2] 点击“添加商品（mapActions）”后商品数量加 1，`byId(1)` 仍为“苹果”，watch 观察到的数量变为新长度，最近一次 action 变为 `addItem`。
- [B3] 离开页面时 `stopWatch` 与 `stopSubscribe` 中的取消函数会被调用，页面切换过程不报错。
- [C1] 只在 TODO 位置补全：`src/store/index.js` 的 `byId` 是返回函数的 getter，返回 `(id) => state.items.find((item) => item.id === id) || null`，且 getter 内不修改 state；`src/App.vue` 的 `computed` 用 `...mapGetters(['byId'])`，`created` 中用 `this.$store.watch((state) => state.items.length, cb)` 和 `this.$store.subscribeAction({ after: ... })`，并分别把返回的取消函数保存到 `this.stopWatch`、`this.stopSubscribe`。不修改其它数据、`beforeDestroy`、`src/main.js`，不引入额外依赖。

## 理解题

- [U1] 为什么 `byId` 不能写成一个普通 getter 直接返回商品对象，而要返回一个函数？
  - 关键点：getter 在读取时计算，需要通过 `byId(1)` 在调用时传入 id；返回函数后可以按参数查询；getter 本身不接收调用时的动态参数。
- [U2] `store.watch` 和 `store.subscribeAction({ after })` 各自观察什么，区别是什么？
  - 关键点：`watch` 观察 state 或 getter 表达式的值，值变化时回调；`subscribeAction` 监听 action 的分发，`after` 在 action 完成后回调；前者关注状态结果，后者关注操作事件。
- [U3] 为什么页面初始 `watchedLength` 是 0，而不是 store 里实际的商品数量 1？
  - 关键点：`store.watch` 只在被观察值变化时触发回调；初始不会立刻调用回调；`watchedLength` 的初始值来自组件 `data`，首次添加商品后才被更新为新长度。

## 不检查

- 页面布局、配色、字体、按钮样式和文本展示格式。
- 练习没有要求的 getter 缓存验证、持久化、路由或额外依赖。
