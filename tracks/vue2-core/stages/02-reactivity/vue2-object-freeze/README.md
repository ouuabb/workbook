# Object.freeze 与不可变快照

对应线上知识卡：[VUE2-2.4 Object.freeze 与不可变快照](https://cordis.234.wiki/cards/8bfbc026-5661-4187-a8d4-2ed56f3a21de)

## 目标

用 `Object.freeze` 固定只读空快照，修改前先 `cloneSnapshot` 拷贝，理解冻结对象为什么不能被 Vue 观察。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-object-freeze
```

只想换端口时加 `--port 5174`。

## 任务

1. 把文件顶部的 `EMPTY_SNAPSHOT` 改成 `Object.freeze({ collections: [], history: [], settings: {} })`。
2. 实现 `cloneSnapshot(snapshot)`：返回新对象，`collections` / `history` 用 `slice()` 拷贝，`settings` 用 `{ ...snapshot.settings }` 拷贝。
3. 实现 `tryMutate()`：用 `try { this.snapshot.settings.theme = 'dark' } catch (error) { this.message = error.name }` 捕获直接改冻结常量的错误。
4. 实现 `addCollection()`：先 `cloneSnapshot(this.snapshot)`，再往副本的 `collections` push 一项，最后整体赋回 `this.snapshot`。

## 自检

- 点击“直接改冻结快照”后，页面提示 `TypeError`，`snapshot` 内容不变。
- 点击“拷贝后追加集合”后，`snapshot.collections` 里出现新集合，页面列表随之更新。
- 拷贝出来的副本与原 `EMPTY_SNAPSHOT` 不是同一个引用，原冻结常量依然为空。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么尝试 `this.snapshot.settings.theme = 'dark'` 会得到 `TypeError`？
- [U2] 为什么被 `Object.freeze` 冻结的对象不能被 Vue 2 观察为响应式？
- [U3] `cloneSnapshot` 为什么要分别用 `slice()` 和 `{ ...snapshot.settings }` 拷贝，而不能直接返回 `snapshot` 或只做顶层浅拷贝？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
