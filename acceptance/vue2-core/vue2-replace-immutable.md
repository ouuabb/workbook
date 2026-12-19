# 验收单：vue2-replace-immutable

- 练习：`vue2-core/stages/02-reactivity/09-vue2-replace-immutable`
- 知识卡：VUE2-2.2 整体替换与不可变更新
- 验收版本：1

## 必过项

- [B1] 点击“重命名集合 A”后，列表第一项名称变为“集合 A（已改名）”，第二项仍为“集合 B”。
- [B2] 点击“往草稿加一条请求”后，`draft` 预览中的 `requestIds` 每次多出一个 `"req-new"`，多次点击逐次累加。
- [B3] 在浏览器控制台对比 `window.__lastCollections` 与当前 `collections`：旧数组及其第一项都未被修改，且 `old === this.collections` 与 `old[0] === this.collections[0]` 都为 `false`。

- [C1] 在 `src/App.vue` 中 `renameCollection` 用 `this.collections.map` 返回新数组并用对象展开生成匹配项的新对象，再整体赋回 `this.collections`（保留 `window.__lastCollections` 赋值）；`addRequestToDraft` 用对象展开与 `concat` 整体替换 `this.draft`；不直接修改原数组元素或 `push` 到原数组，不引入额外依赖。

## 理解题

- [U1] 为什么重命名后 `old === this.collections` 和 `old[0] === this.collections[0]` 都是 `false`？
  - 关键点：`map` 会返回一个新数组，匹配项用对象展开生成新对象，只替换 `name`；旧数组和旧元素对象引用保持不变；整体赋回 `this.collections` 后引用已更换，因此两次引用比较都不相等。
- [U2] 直接修改原对象（如 `collections[0].name = ...`）也能触发更新，为什么本练习还要求不可变更新？
  - 关键点：不可变更新不破坏旧引用，旧数据可保留用于对比/历史记录；每次替换产生明确的新引用，数据变更路径清晰、便于追踪与回滚；避免共享引用被意外改动造成难以定位的问题。
- [U3] 往草稿追加请求时为什么用对象展开加 `concat`，而不是直接 `push` 到 `requestIds`？
  - 关键点：`concat` 返回包含新元素的新数组，对象展开生成新 `draft` 对象，原 `draft` 及其数组不被改动；整体替换才符合“不修改旧引用”的不可变更新要求。

## 不检查

- 页面布局、配色、字体、按钮样式或额外装饰。
- 本练习没有要求的其他不可变工具库（如 Immutable.js）、性能优化或额外依赖。
