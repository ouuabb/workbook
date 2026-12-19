# 验收单：v3-composable-basics

- 练习：`vue3-core/stages/09-composables/72-v3-composable-basics`
- 知识卡：VUE3-9.1.1 自定义 hooks 是什么
- 验收版本：1

## 必过项

- [B1] 页面初始显示 count 为 0、double 为 0。
- [B2] 点击“加 2”后 count 变为 2、double 变为 4；再次点击 count 变为 4、double 变为 8。
- [C1] 在 `src/useCounter.js` 中实现 `useCounter(step = 1)`：用 `ref(0)` 创建 count，用 `computed` 由 count 派生 double（count * 2），`inc()` 让 count 增加 step，返回 `{ count, double, inc }`；不改 `src/App.vue` 顶层调用 `useCounter(2)` 与模板，不改入口与样式。

## 理解题

- [U1] 为什么 `useCounter` 返回普通对象里的 ref，组件解构后在模板里仍不用写 `.value`？
  - 关键点：模板会对顶层 ref 自动解包；解构出的 count、double 仍是 ref，并在模板渲染时自动解包。
- [U2] 为什么 `double` 应由 `computed` 从 `count` 派生，而不是在 `inc()` 里手动同步两个变量？
  - 关键点：派生状态随源状态自动更新，只需维护一份源状态；手动维护两份容易不同步。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 练习没有要求的副作用清理、参数校验或额外计数器操作。
