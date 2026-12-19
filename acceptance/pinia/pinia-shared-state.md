# 验收单：pinia-shared-state

- 练习：`pinia/stages/01-basics/01-pinia-shared-state`
- 知识卡：PINIA-1.1 Pinia 是什么
- 验收版本：1

## 必过项

- [B1] 页面显示两个面板，打开时两个面板中的 `count` 都是 0。
- [B2] 点击面板 A 的“加一”后，面板 A 和面板 B 的 `count` 都加 1，`double` 都变成当前 `count` 的两倍。
- [C1] 在 `src/stores/counter.js` 中用 Setup Store 定义 `count`、`double`、`increment` 并返回；两个面板都通过 `useCounterStore()` 读取同一份状态，不用 props 或各自局部状态伪造共享。

## 理解题

- [U1] 面板 A 和面板 B 没有父子传值，为什么点击 A 的按钮后 B 也会更新？
  - 关键点：两个组件拿到的是同一个 Pinia store 实例；状态是响应式共享的；所有使用该 store 的视图都会随状态更新。
- [U2] `double` 为什么应该基于 `count` 计算，而不是在 `increment` 里手动给它加一？
  - 关键点：派生状态由源状态计算；只改源状态就能保持同步；手动维护两份状态容易不一致。

## 不检查

- 页面布局、配色、字体、面板装饰和按钮样式。
- 本练习没有要求的持久化、插件、多个 store 或额外路由。
