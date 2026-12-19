# 验收单：v3-watch-new-old

- 练习：`vue3-core/stages/04-watch/30-v3-watch-new-old`
- 知识卡：VUE3-4.1.3 watch 的 new 与 old
- 验收版本：1

## 必过项

- [B1] 首次加载显示当前第 1 页、上一页是第 1 页、方向为“—”，不显示 `undefined`。
- [B2] 点击“下一页”后 `lastPage` 变为上一页（原页码），方向显示“前进”。
- [B3] 点击“上一页”后 `lastPage` 变为原来那一页，方向显示“后退”。
- [C1] 在 `setup` 中用 `watch(page, (next, prev) => ...)` 更新 `lastPage`（`prev` 为 `undefined` 时取 1）与 `dir`（`next > prev` 显示“前进”，否则显示“后退”），不改初始值，不整体替换 ref。

## 理解题

- [U1] 首次触发 watch 回调时 `prev` 为什么可能是 `undefined`？应如何处理？
  - 关键点：没有 `immediate` 时首次回调发生在第一次变化后，此前没有记录旧值；需要用 `prev ?? 1` 兜底，避免显示 `undefined`。
- [U2] 如何区分“前进”和“后退”？首次加载为什么应保持方向为“—”？
  - 关键点：比较 `next > prev` 判前进、`next < prev` 判后退；首次加载未触发回调，`dir` 保持初始值“—”，不能误判。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的页码上下限、路由同步或额外依赖。
