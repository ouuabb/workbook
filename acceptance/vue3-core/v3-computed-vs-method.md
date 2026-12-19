# 验收单：v3-computed-vs-method

- 练习：`vue3-core/stages/03-computed/25-v3-computed-vs-method`
- 知识卡：VUE3-3.1.3 computed 与 method 的区别
- 验收版本：1

## 必过项

- [B1] 两条记录都成功时成功率为 `100%`，把第一条改成失败后成功率为 `50%`。
- [B2] 列表里 `120` 显示为 `120ms`，`1500` 显示为 `1.50s`。
- [B3] 点击“只重渲染”时控制台只出现 `method: formatDuration` 日志，不出现 `computed: successRate` 日志。
- [C1] `successRate` 用 `computed` 计算成功条数占比并四舍五入，`total` 为 0 时返回 0，getter 开头打印 `console.log('computed: successRate')`；`formatDuration(ms)` 为带参方法，小于 1000 返回 `${ms}ms`，否则换算成秒并保留两位小数，函数开头打印 `console.log('method: formatDuration', ms)`；保留模板与已有状态，不改用方法实现 `successRate`，不给 computed 传参。

## 理解题

- [U1] 什么时候该用 computed，什么时候该用带参数的 method？
  - 关键点：依赖响应式数据、无参且可缓存的派生/聚合结果用 `computed`；需要按参数逐项计算、每次调用结果随参数变化的用 method。
- [U2] 为什么“只重渲染”时只有 method 日志？
  - 关键点：模板渲染会为每条记录调用 `formatDuration`；`successRate` 依赖的 `entries` 未变，computed 使用缓存不重新执行 getter。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他统计项、持久化或额外依赖。
