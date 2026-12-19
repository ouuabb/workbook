# 验收单：v3-nav-builtins

- 练习：`vue3-nav/stages/11-builtin-components/19-v3-nav-builtins`
- 知识卡：VUE3-11.1 内置组件：Teleport、Suspense、KeepAlive
- 验收版本：1

## 必过项

- [B1] 点击“打开弹窗”后 `document.body` 下存在 `.modal` 且不在 `#app` 内，点击“关闭弹窗”后移除。
- [B2] 在 TabA 输入 `abc` 后切到 TabB 再切回 TabA，输入框值为 `abc`。
- [B3] 页面首次显示 `加载中…`，随后显示 `异步内容已加载`。
- [C1] 使用 `<Teleport to="body">`、`<KeepAlive>` 与 `<Suspense>`，异步组件用 `defineAsyncComponent` 定义，`AsyncPanel.vue` 使用顶层 `await`。

## 理解题

- [U1] `Teleport` 的内容为什么还能使用父组件的数据和事件？
  - 关键点：Teleport 只改变真实 DOM 的挂载位置，组件的逻辑父子关系、响应式作用域与依赖注入保持不变。
- [U2] `KeepAlive` 缓存组件时，组件的挂载与卸载钩子如何变化？
  - 关键点：首次进入触发 mounted，切走时触发 deactivated，切回触发 activated，缓存销毁时才触发 unmounted。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
