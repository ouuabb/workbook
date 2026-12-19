# 验收单：v3-computed-cache

- 练习：`vue3-core/stages/03-computed/24-v3-computed-cache`
- 知识卡：VUE3-3.1.2 computed 的缓存
- 验收版本：1

## 必过项

- [B1] 页面刚打开时，computed 执行次数和 method 执行次数都显示 1。
- [B2] 点击“改 count”后两个计数都加 1，`doubled` 与 method 结果同步变化。
- [B3] 点击“只重渲染”后 `computed` 计数不变，只有 `method` 计数加 1。
- [C1] `doubled` 用 `computed` 包住 getter：先把 `stats.computedCalls` 加 1，再返回 `count.value * 2`；`doubledByMethod` 每次调用先把 `stats.methodCalls` 加 1，再返回 `count.value * 2`；保留并返回已有状态和模板。

## 理解题

- [U1] computed 什么时候失效重新计算，什么时候复用缓存？
  - 关键点：依赖（`count`）变化时标记失效，下次读取才重新执行 getter；依赖未变时读取直接返回缓存，不再次执行 getter。
- [U2] 为什么“只重渲染”时 method 计数增加而 computed 计数不变？
  - 关键点：模板每次渲染都会调用 `doubledByMethod()`；`doubled` 的依赖未变，读取走缓存不重新执行 getter。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他派生值或额外依赖。
