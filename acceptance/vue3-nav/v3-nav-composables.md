# 验收单：v3-nav-composables

- 练习：`vue3-nav/stages/09-composables/16-v3-nav-composables`
- 知识卡：VUE3-9.1 组合式函数：把逻辑装进 use 函数
- 验收版本：1

## 必过项

- [B1] 初始左侧计数 0、两倍 0；右侧计数 10、两倍 20。
- [B2] 点击左侧“加一”后左侧计数变 1、两倍变 2，右侧保持 10、两倍 20。
- [B3] 点击右侧“重置”后右侧恢复 10、两倍 20。
- [C1] `useCounter` 返回 `count`、`increment`、`reset`、`double`，其中 `double` 用 `computed` 派生；App 调用两次得到独立状态。

## 理解题

- [U1] 两次调用 `useCounter` 为什么得到两份独立状态？
  - 关键点：`count` 声明在 `useCounter` 函数内部，每次调用创建新的 ref 实例。
- [U2] 组合式函数为什么要在 `setup` 同步阶段调用？
  - 关键点：依赖组件实例的钩子与 inject 需要当前实例上下文，异步回调或事件触发时上下文已结束。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
