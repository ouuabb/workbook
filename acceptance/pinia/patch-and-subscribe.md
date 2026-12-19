# 验收单：patch-and-subscribe

- 练习：`pinia/stages/05-state-events/10-patch-and-subscribe`
- 知识卡：PINIA-5.1 $patch 与 $subscribe
- 验收版本：1

## 必过项

- [B1] 页面初始显示 count：0，订阅日志为空。
- [B2] 点击“对象 $patch +1”后 count 增加 1，日志新增一条并包含当前 count。
- [B3] 点击“函数 $patch 加 step”后 count 增加 step，日志再新增一条。
- [B4] 组件卸载后，原订阅不再继续向日志记录新的 state 变化。
- [C1] 只在 `src/App.vue` 的 TODO 处补全：分别用对象形式和函数形式调用 `store.$patch`；在 `onMounted` 中注册 `store.$subscribe` 并保存其返回的停止函数，在 `onUnmounted` 中调用该停止函数；不修改 `src/stores/counter.js`。

## 理解题

- [U1] 对象形式和函数形式的 `$patch` 有什么区别，各自适合什么场景？
  - 关键点：对象形式按字段浅层合并，适合简单字段更新；函数形式接收 state 直接修改，适合基于当前 state 计算或数组、嵌套对象操作；两种方式修改 state 都能被 `$subscribe` 观察到。
- [U2] 为什么要在 `onUnmounted` 中调用 `$subscribe` 返回的停止函数？
  - 关键点：订阅由组件注册，回调持有组件状态；不停止会在组件卸载后继续接收变化并造成泄漏；`$subscribe` 返回的停止函数用于显式退订，`onUnmounted` 是执行清理的时机。

## 不检查

- 页面布局、配色、字体和日志样式。
- 本练习没有要求的日志持久化或拆分组件。
