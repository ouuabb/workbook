# 验收单：side-effects

- 练习：`vue3-recitation/stages/00-basics/01-side-effects`
- 知识卡：VUE3R-0.1 副作用
- 验收版本：1

## 必过项

- [B1] `total` 使用 `computed` 计算 `price * quantity`；页面加载时显示 10，修改价格或数量后总价同步变化。
- [B2] 总价变化后 `logs` 追加一条包含旧值和新值的记录；只修改价格或只修改数量都只追加一条。
- [B3] `computed` 回调内没有写日志或修改其他外部状态，`watch` 和 `watchEffect` 的回调负责写日志。
- [B4] 点击“开启 watchEffect”后立即向 `effectLogs` 追加当前总价；之后修改价格或数量会自动追加新记录，效果来自 `watchEffect` 自动追踪回调里读到的 `total`，没有显式写依赖列表。
- [B5] `watchEffect` 用 `onCleanup` 注册清理：重跑前追加“清理上一次记录”，停止时也触发清理；点击“停止 watchEffect”后状态变为“已停止”，继续修改价格或数量不再追加自动记录。
- [C1] 只修改 `src/App.vue` 的 `TODO 1`～`TODO 3` 范围；保留模板结构和已提供的按钮与日志区域，不改 `src/main.js` 和入口页面，不引入额外依赖。

## 理解题

- [U1] 什么是副作用？结合知识卡再举两个副作用例子（如改 DOM、写 localStorage、发请求）。
  - 关键点：副作用是函数运行时对外部造成影响：修改外部变量、改 DOM、写 localStorage、发请求、启动定时器；只算返回值的是纯函数；所举例子应来自这些副作用（如改 DOM、写 localStorage、发请求）。
- [U2] 为什么总价放在 computed 里算，而把写日志放进 watch？
  - 关键点：computed 负责纯计算并按依赖缓存；写日志属于副作用，watch 在 total 变化后执行，这样计算保持纯函数。
- [U3] watchEffect 如何知道依赖哪些数据？它的清理函数和停止函数分别在什么时候执行？
  - 关键点：watchEffect 运行回调时自动收集回调里读到的响应式依赖；onCleanup 注册的清理在下次重跑前和调用停止函数时执行；watchEffect 返回的函数用来停止它，停止后依赖变化不再触发回调。

## 不检查

- 页面布局、配色、字体和额外装饰。
- 本练习没有要求的其他功能、路由或依赖。
