# 验收单：modules-dynamic-register

- 练习：`vuex/stages/03-getters-modules/06-modules-dynamic-register`
- 知识卡：VUEX-3.2 modules、namespaced 与动态模块
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `counter` 模块未注册，`count` 与 `double` 均为“未注册”，根 `state.message` 为“根模块”。
- [B2] 点击“registerModule('counter')”后显示已注册，`count` 为 0、`double` 为 0。
- [B3] 点击“counter/increment +1”后 `count` 加 1，`double` 显示当前 `count` 的两倍。
- [B4] 点击“unregisterModule('counter')”后回到未注册状态；再次点击注册后 `count` 重新为 0。
- [C1] 只在 `src/App.vue` 的 `register`、`unregister` 方法 TODO 位置补全：分别调用 `this.$store.registerModule('counter', counterModule)` 和 `this.$store.unregisterModule('counter')`；保持根 `src/store/index.js` 不静态注册 `counter` 模块，不修改 `src/store/modules/counter.js`、`src/main.js`，不引入额外依赖。

## 理解题

- [U1] 在根 store 的 `modules` 选项里静态注册，和运行时调用 `registerModule` 注册，区别是什么？
  - 关键点：静态注册在创建 store 时就存在；`registerModule` 在运行时按需加入模块；动态注册的模块还可以用 `unregisterModule` 移除，可按需加载。
- [U2] 为什么 `unregisterModule('counter')` 之后再次注册，`count` 会从 0 开始而不是保留之前的值？
  - 关键点：`unregisterModule` 会移除该模块的 state 与注册信息；再次 `registerModule` 会重新执行模块的 `state()` 函数；因此得到一份新初始化的模块状态。
- [U3] 为什么 `increment` 要提交为 `counter/increment`，而不是直接提交 `increment`？
  - 关键点：`counter` 模块设置了 `namespaced: true`；模块的 mutations、actions、getters 都被加上 `counter/` 前缀；未带前缀的 `increment` 在根命名空间下找不到。

## 不检查

- 页面布局、配色、字体、按钮样式和禁用状态的视觉样式。
- 练习没有要求的持久化、模块热重载、嵌套动态模块或额外依赖。
