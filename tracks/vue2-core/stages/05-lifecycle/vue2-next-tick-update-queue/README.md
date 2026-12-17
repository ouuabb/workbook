# VUE2-5.7 $nextTick 与更新队列

对应线上知识卡：[VUE2-5.7 $nextTick 与更新队列](https://cordis.234.wiki/cards/803e6cfb-2b6e-4ece-9785-23cef41fa051)

## 目标

修改响应式状态后，DOM 不会立刻更新；用 `$nextTick` 等到本轮更新完成，再读取新渲染出来的元素尺寸和聚焦。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-next-tick-update-queue
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `App.vue` 的 `showAndMeasure` 中：先把 `result` 设置为一段较长的文字并令 `showResult = true`，然后记录 `beforeHeight`，再用 `await this.$nextTick()`。
2. `await` 之后读取 `this.$refs.resultBox` 的 `offsetHeight`，并调用 `this.$refs.search.focus()`。
3. 运行后点击“显示并测量”，确认 beforeHeight 记录的是更新前的值（没有元素时为 0），afterHeight 是渲染后的真实高度，输入框获得焦点。
4. 把 `$nextTick` 去掉直接读取，对比两者的差异。

## 自检

- 点击后页面出现高盒子，afterHeight 大于 0，beforeHeight 为 0 或旧值。
- 搜索输入框自动获得焦点。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `beforeHeight` 是 0 或旧值，而 `await this.$nextTick()` 之后的 `afterHeight` 才是新高度？
- [U2] 如果去掉 `await this.$nextTick()` 直接读取 `this.$refs.resultBox.offsetHeight`，会发生什么？

## 你可以先看

- `src/App.vue`
