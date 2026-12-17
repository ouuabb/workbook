# computed 的缓存

对应线上知识卡：[VUE3-3.1.2 computed 的缓存](https://cordis.234.wiki/cards/439924fd-a467-41ab-85c5-a55f44632b4f)

## 目标

在 `src/App.vue` 中对比 `computed` 与普通方法的执行次数，观察依赖不变时 computed 复用缓存。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-computed-cache
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `doubled`：用 `computed` 包住 getter，执行时先把 `stats.computedCalls` 加 1，再返回 `count.value * 2`。
2. 实现 `doubledByMethod()`：每次调用先把 `stats.methodCalls` 加 1，再返回 `count.value * 2`。
3. 保留并返回已有状态，让模板能显示两个结果和执行次数。
4. 分别点击“改 count”和“只重渲染”，比较两个计数的变化。

## 自检

- 页面刚打开时，两个计数都是 1。
- 点击“改 count”后，两个计数都加 1，两个结果同步变化。
- 点击“只重渲染”后，`computed` 计数不变，只有 method 计数加 1。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] computed 什么时候失效重新计算，什么时候复用缓存？
- [U2] 为什么“只重渲染”时 method 计数增加而 computed 计数不变？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
