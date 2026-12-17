# nextTick 是什么

对应线上知识卡：[VUE3-6.1.5 nextTick 是什么](https://cordis.234.wiki/cards/54d9780a-54dc-47b2-81be-2dfdee7f9edd)

## 目标

理解数据更新与 DOM 更新的时序差异，使用 nextTick 等待 DOM 刷新后再读取行数并聚焦新输入框。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-nexttick-dom-update
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `addRow()`：先向 `rows` 追加一行，记录追加后立刻从 DOM 读到的行数。
2. `await nextTick()` 之后再读取一次真实 DOM 行数。
3. 在等待之后，用函数 ref 记录下来的最后一行输入框调用 `focus()`。
4. 点击按钮，对比“立刻读取”和“nextTick 后读取”的差异。

## 自检

- “立刻读取”的次数比“nextTick 后读取”少 1。
- 每次追加后，最新一行的输入框获得焦点。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么追加数据后立刻读取 `listEl.value.children.length` 还是旧值，等 `nextTick` 后才多 1？
- [U2] 为什么聚焦最新一行的输入框也必须等到 `nextTick` 之后？

## 你可以先看

- `src/App.vue` 中的 `addRow()`、`setLastInput()` 与 `TODO` 注释。
- 知识卡“最小示例”和“边界与常见错误”中关于 DOM 更新时机的部分。
