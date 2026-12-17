# hooks 与 mixin 的区别

对应线上知识卡：[VUE3-9.1.4 hooks 与 mixin 的区别](https://cordis.234.wiki/cards/bf8a6cc8-5770-4f4e-a97c-b45a8577eafb)

## 目标

在同一个组件里调用两次 `useNotice()`，用重命名解构避免两个 `push` 命名冲突，并观察它们共享同一份队列。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-composable-vs-mixin
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `src/App.vue` 中调用两次 `useNotice()`，用重命名解构分别得到 `notifySave` 和 `notifyCopy`。
2. `save()` 调用 `notifySave('已保存')` 并把 `lastAction` 设为 `保存`。
3. `copy()` 调用 `notifyCopy('已复制')` 并把 `lastAction` 设为 `复制`。
4. 不改 `src/useNotice.js`，观察两个按钮写入的是同一个 `messages` 队列。

## 自检

- 点击“保存”后“最近操作”显示 `保存`，队列出现 `已保存`。
- 再点击“复制”后队列变成 `已保存 / 已复制`，两个 `push` 没有互相覆盖。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么同一个组件里调用两次 `useNotice()` 后，队列能同时看到两条记录，而不是各有一份？
- [U2] 相比 mixin，composable 在来源追踪和命名冲突上有什么差别？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释和 `src/useNotice.js`。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
