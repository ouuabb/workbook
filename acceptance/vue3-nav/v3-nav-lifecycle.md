# 验收单：v3-nav-lifecycle

- 练习：`vue3-nav/stages/05-lifecycle/09-v3-nav-lifecycle`
- 知识卡：VUE3-5.1 生命周期：在固定时机干活
- 验收版本：1

## 必过项

- [B1] 初始日志包含 `mounted`。
- [B2] 点击 Child 的更新按钮后 `label` 从 `A` 变为 `B`，日志追加 `updated`。
- [B3] 点击“切换子组件”隐藏后日志追加 `unmounted`；再次显示后追加 `mounted`。
- [C1] 在 Child 中使用 `onMounted`、`onUpdated`、`onUnmounted` 三个钩子。
- [C2] Child 通过 props 接收 `label`，通过 `emit('log', ...)` 与 `emit('update:label', ...)` 通知父组件。

## 理解题

- [U1] `onUpdated` 在什么时机执行？为什么不在其中修改状态？
  - 关键点：组件因状态变化重新渲染并更新 DOM 后执行；修改状态会再次触发更新，容易形成循环。
- [U2] 父组件和子组件卸载时的钩子顺序是什么？
  - 关键点：父 beforeUnmount → 子 beforeUnmount → 子 unmounted → 父 unmounted。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
