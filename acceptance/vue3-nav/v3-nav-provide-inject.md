# 验收单：v3-nav-provide-inject

- 练习：`vue3-nav/stages/07-component-communication/14-v3-nav-provide-inject`
- 知识卡：VUE3-7.4 跨层级通信：provide/inject 与事件总线
- 验收版本：1

## 必过项

- [B1] 初始 Grandchild 显示 `light`。
- [B2] 点击切换按钮后显示 `dark`，再次点击恢复 `light`。
- [C1] 父组件用 `provide` 提供 `theme`（ref）与 `toggleTheme`，Grandchild 用 `inject` 读取并调用。

## 理解题

- [U1] `provide` / `inject` 的生效范围是什么？
  - 关键点：当前组件及其全部后代组件；兄弟组件和父级不在范围内。
- [U2] 提供 ref 与提供普通字符串在响应式上有什么区别？
  - 关键点：提供 ref 时后代读取 `.value` 保持响应；提供普通字符串后代拿到固定值。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
