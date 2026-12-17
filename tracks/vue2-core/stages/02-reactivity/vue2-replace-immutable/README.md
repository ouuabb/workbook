# 整体替换与不可变更新

对应线上知识卡：[VUE2-2.2 整体替换与不可变更新](https://cordis.234.wiki/cards/d5320ff5-bd9d-41e4-8f83-0edfd7d81a12)

## 目标

用 `map` + 对象展开、`concat` 构造新对象/新数组再整体赋值，体会“不修改旧引用”的不可变更新。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-replace-immutable
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `renameCollection(id)`：用 `this.collections.map(...)` 返回新数组，只把匹配项的 `name` 改成 `item.name + '（已改名）'`，再整体赋回 `this.collections`。
2. 实现 `addRequestToDraft()`：用对象展开 + `concat` 整体替换 `this.draft`，给 `requestIds` 追加 `'req-new'`。
3. 在改名方法里先把旧数组存到 `window.__lastCollections`，改名后对比 `old === this.collections` 与 `old[0] === this.collections[0]`，确认都是 `false`。

## 自检

- 点击“重命名集合 A”后，列表第一项名称变为“集合 A（已改名）”，第二项不变。
- 点击“往草稿加一条请求”后，`draft` 预览中的 `requestIds` 每次多出一个 `"req-new"`。
- 控制台里旧数组与旧第一项的引用都没有被改动。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么重命名后 `old === this.collections` 和 `old[0] === this.collections[0]` 都是 `false`？
- [U2] 直接修改原对象（如 `collections[0].name = ...`）也能触发更新，为什么本练习还要求不可变更新？
- [U3] 往草稿追加请求时为什么用对象展开加 `concat`，而不是直接 `push` 到 `requestIds`？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
