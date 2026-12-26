# 验收单：computed-basics

- 练习：`vue3-recitation/stages/03-computed/07-computed-basics`
- 知识卡：VUE3R-3.1 computed
- 验收版本：2

## 必过项

- [B1] 页面初始 total 为 24；修改单价或数量后 total 等于两者乘积并立即更新。
- [B2] 开启 `useDiscount` 后修改折扣，`discountPrice` 等于 `total * discount`；关闭后修改折扣，`discountPrice` 仍等于 `total`。
- [B3] `fullName` 等于 `user.first + user.last`，点击“改名”后同步变化。
- [B4] `nickname` 通过带 `get`、`set` 的 `computed` 声明；点击“写 nickname”后 `nickname`、`user.first` 和 `fullName` 同步变化。
- [B5] `discountPrice` 通过 `computed` 实现，条件分支根据 `useDiscount` 读取 `discount`。
- [B6] `total`、`fullName`、`discountPrice` 由 `computed` 的 getter 计算，`nickname` 由带 `get`、`set` 的 `computed` 声明；getter 内允许任意等价表达式和中间变量，派生值不得用 `ref` 手写赋值或 `watch` 手动同步来绕过。
- [B7] 点击“调用 method 5 次”后 method 调用次数增加 5，且页面“method 最近返回值”等于 `price * quantity`（初始为 24）；修改单价或数量后再次点击，“method 最近返回值”等于修改后的 `price * quantity`；点击“读取 computed 5 次”后 computed getter 执行次数保持不变；修改单价或数量后 getter 执行次数增加 1。
- [C1] 只修改 `src/App.vue` 中 `TODO` 标记的代码范围，保留已有模板、入口和样式，不引入额外依赖（预置的 `methodValue` 与 `callMethodFiveTimes` 保持原样）。

## 理解题

- [U1] computed 的缓存机制是什么？它和普通函数有什么区别？
  - 关键点：首次读取时计算并缓存结果，依赖不变时复用缓存，依赖变化后下次读取重新计算；普通函数每次调用都重新执行。
- [U2] 为什么关闭 useDiscount 后修改 discount，discountPrice 没有变化？
  - 关键点：computed 的依赖是本次实际读到的数据，条件分支没走到的 discount 不算依赖。
- [U3] computed 默认能直接赋值吗？需要可写时怎么写？
  - 关键点：默认只读；传 get 和 set 可写，set 把值写回真正的响应式数据。
- [U4] 把 computed 的回调写成 async 会怎样？为什么计算结果可能不准确？
  - 关键点：computed 在被读取时立即执行并同步返回，异步回调返回 Promise，计算完成前界面读到的是未完成结果，计算结果可能不准确。
- [U5] computed 会按时间过期吗？它什么时候才重新计算？
  - 关键点：缓存是否失效看依赖是否变化，不按时间过期；只有依赖变化后，下一次读取才重新计算。
- [U6] 什么场景适合用 computed，什么场景适合用 method？
  - 关键点：computed 适合没有参数、结果只依赖响应式状态的纯派生计算，按依赖缓存；需要传参或由事件触发时用 method，method 每次调用都执行。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
