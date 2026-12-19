# 验收单：v3-nav-setup

- 练习：`vue3-nav/stages/01-setup/01-v3-nav-setup`
- 知识卡：VUE3-1.1 setup：组件的入口
- 验收版本：1

## 必过项

- [B1] 初始显示 `0`，点击按钮后显示 `1`，再次点击显示 `2`。
- [B2] 使用 `export default { setup() { ... } }` 形式，模板通过 setup 返回的成员读取 `count` 与调用 `add`。
- [C1] 在 setup 内用 `ref` 声明状态并通过 `.value` 修改，返回值包含 `count` 与 `add`。

## 理解题

- [U1] setup 的返回值如何决定模板能访问什么？
  - 关键点：返回对象时 properties 暴露给模板，其中的 ref 自动解包；返回函数时函数作为 render 函数，接收 h 创建 VNode。
- [U2] setup 中解构 `props` 会带来什么结果，如何保留响应式？
  - 关键点：解构得到调用时的快照值，后续 props 变化时模板保留旧值；使用 `toRefs(props)` 或保留 `props` 对象读取属性保持响应式。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
