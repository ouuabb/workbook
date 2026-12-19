# 验收单：v3-composable-vs-mixin

- 练习：`vue3-core/stages/09-composables/75-v3-composable-vs-mixin`
- 知识卡：VUE3-9.1.4 hooks 与 mixin 的区别
- 验收版本：1

## 必过项

- [B1] 点击“保存”后“最近操作”显示“保存”，队列出现“已保存”。
- [B2] 再点击“复制”后“最近操作”显示“复制”，队列变为“已保存 / 已复制”，两个 `push` 没有互相覆盖。
- [B3] 同一个组件里两次调用 `useNotice()` 写入的是同一个 `messages` 队列，而不是各自独立的队列。
- [C1] 在 `src/App.vue` 中调用两次 `useNotice()`，用重命名解构分别得到 `notifySave` 与 `notifyCopy`；`save()` 调用 `notifySave('已保存')` 并把 `lastAction` 设为 `'保存'`，`copy()` 调用 `notifyCopy('已复制')` 并把 `lastAction` 设为 `'复制'`；不修改 `src/useNotice.js`。

## 理解题

- [U1] 为什么同一个组件里调用两次 `useNotice()` 后，队列能同时看到两条记录，而不是各有一份？
  - 关键点：`useNotice` 的 `messages` 是模块级共享 ref，每次调用返回同一引用；两个 `push` 都写入同一队列。
- [U2] 相比 mixin，composable 在来源追踪和命名冲突上有什么差别？
  - 关键点：composable 是显式函数调用，返回值可解构重命名，来源清晰可追踪；mixin 把成员静默合并进组件选项，命名冲突会覆盖且来源不明确。

## 不检查

- 页面布局、配色、字体、按钮样式。
- 练习没有要求的其他操作类型、消息删除或额外队列功能。
