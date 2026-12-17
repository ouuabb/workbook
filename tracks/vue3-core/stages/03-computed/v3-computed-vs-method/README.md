# computed 与 method 的区别

对应线上知识卡：[VUE3-3.1.3 computed 与 method 的区别](https://cordis.234.wiki/cards/0183960f-8fb1-4937-bef1-a9c7fa9400a0)

## 目标

在 `src/App.vue` 中同时用 `computed` 做聚合、用 method 做带参格式化，分清两者的分工。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-computed-vs-method
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `successRate`：用 `computed` 计算成功条数占比并四舍五入，`total` 为 0 时返回 0；在 getter 开头打印 `console.log('computed: successRate')`。
2. 实现 `formatDuration(ms)`：小于 1000 返回 `${ms}ms`，否则换算成秒并保留两位小数（例如 `1.50s`）；在函数开头打印 `console.log('method: formatDuration', ms)`。
3. 保留模板与已有状态，不把 `successRate` 改成方法，也不给 computed 传参。
4. 切换第一条记录的状态、点击“只重渲染”，在控制台观察谁被重新执行。

## 自检

- 两条记录都成功时成功率为 100%，第一条改成失败后为 50%。
- 列表里 `120` 显示为 `120ms`，`1500` 显示为 `1.50s`。
- 点击“只重渲染”时，控制台只出现 `method: formatDuration` 日志。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 什么时候该用 computed，什么时候该用带参数的 method？
- [U2] 为什么“只重渲染”时只有 method 日志？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
