# toRefs 是什么

对应线上知识卡：[VUE3-2.3.3 toRefs 是什么](https://cordis.234.wiki/cards/35f9f39a-2866-4fcc-83ee-2f5546419902)

## 目标

用 `toRefs` 解构 reactive 对象，让解构出来的每个字段仍是与源同步的 ref。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-to-refs
```

只想换端口时加 `--port 5174`。

## 任务

1. 用 `toRefs(state)` 解构出 `total` 和 `lastUrl`，替换掉现在的普通变量占位。
2. 保持 `record` 中对 `state.total` 和 `state.lastUrl` 的修改不变。
3. 模板直接使用解构出来的 `total` 和 `lastUrl`。

## 自检

- 页面初始显示 `0 次 · 最近 无`。
- 点击“记一次”后变成 `1 次 · 最近 /get`，继续点击计数继续增长。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `toRefs` 返回的新对象本身是不是响应式？
- [U2] 为什么解构后 `total` 和 `lastUrl` 仍能随 `state` 更新？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
