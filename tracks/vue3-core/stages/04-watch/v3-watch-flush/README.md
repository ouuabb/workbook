# VUE3-4.1.7 watch 的 flush 时机

知识卡：https://cordis.234.wiki/cards/e7b143e4-0b9d-4e58-bb48-8fd0217ee3cf

## 目标

用 flush: post 在 DOM 更新后读取元素尺寸，理解 pre 与 post 的时机差别。

## 运行

在仓库根目录执行：

```bash
npm run ex -- vue3-core v3-watch-flush
```

## 任务

在 src/App.vue 中用 `{ flush: 'post' }` 监听 `items`，在回调里读取 `listEl.value` 的 `scrollHeight` 并写入 `tip`（格式：渲染后高度 N px）；点击「加一行」后验证读到的是渲染后的高度。注意 `items` 是 `ref` 数组且 `addRow` 通过 `push` 原地新增，需用 getter（如 `() => items.value.length`）或 `deep: true` 监听，浅监听 `items` 不会因 `push` 触发回调。

完成后回到页面逐项检查下面的自检项；遇到问题时可以先看控制台是否有 Vue 警告。

## 自检

- [ ] 点击「加一行」后 tip 显示「渲染后高度 N px」
- [ ] 继续加行后高度 N 随内容增加
- [ ] 不把 flush 写错成 pre，否则会读到旧高度

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `flush: 'post'` 与默认 `pre` 的时机差别是什么？
- [U2] 为什么读取高度前要确认 `listEl.value` 可用？

## 你可以先看

- 回看知识卡《watch 的 flush 时机》的「概念」「最小示例」与「边界与常见错误」
- 在 src/App.vue 里找到 TODO 注释，先只改 TODO 标出的部分
