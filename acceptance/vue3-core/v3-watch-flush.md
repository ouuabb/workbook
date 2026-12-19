# 验收单：v3-watch-flush

- 练习：`vue3-core/stages/04-watch/34-v3-watch-flush`
- 知识卡：VUE3-4.1.7 watch 的 flush 时机
- 验收版本：1

## 必过项

- [B1] 点击“加一行”后提示显示“渲染后高度 N px”，N 为数字。
- [B2] 继续点击“加一行”后 N 随列表内容增加而变大。
- [C1] 用带 `flush: 'post'` 的 `watch` 监听 `items`（`items` 是 `ref` 数组且 `addRow` 用 `push` 原地新增，需用 getter 如 `() => items.value.length` 或 `deep: true`，确保新增行时回调能触发），在回调中判空后读取 `listEl.value.scrollHeight` 写入 `tip`，格式为 `渲染后高度 ${...} px`，不把 `flush` 写成 `pre`，不改 `addRow` 与模板。

## 理解题

- [U1] `flush: 'post'` 与默认 `pre` 的时机差别是什么？
  - 关键点：`pre` 在组件 DOM 更新前执行回调（默认）；`post` 在 DOM 更新完成后执行，读取布局结果才是新值。
- [U2] 为什么读取高度前要确认 `listEl.value` 可用？
  - 关键点：`listEl` 是模板 ref，挂载前为 `null`；只在 `post` 且已挂载时访问 `scrollHeight`，避免对 `null` 读属性报错。

## 不检查

- 页面布局、配色、字体、列表样式和额外装饰。
- 本练习没有要求的虚拟滚动、节流或额外依赖。
