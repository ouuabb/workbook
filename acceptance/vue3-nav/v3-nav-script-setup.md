# 验收单：v3-nav-script-setup

- 练习：`vue3-nav/stages/01-setup/02-v3-nav-script-setup`
- 知识卡：VUE3-1.2 script setup：更省事的组件写法
- 验收版本：1

## 必过项

- [B1] 初始显示“请输入名字”，输入 `Ada` 后显示 `Hello, Ada`，清空后恢复提示。
- [B2] 使用 `<script setup>` 顶层声明与计算属性，模板直接使用它们。
- [C1] 不写 `export default` 与 `return`，用 `ref` 和 `computed` 完成派生。

## 理解题

- [U1] script setup 与普通 setup 相比，模板暴露成员的方式有什么不同？
  - 关键点：script setup 的顶层绑定自动暴露给模板，无需 return；普通 setup 需要 return 对象或 render 函数。
- [U2] script setup 的代码在什么时机执行？它支持顶层 await 吗？
  - 关键点：在 setup 阶段、每次创建组件实例时执行；支持顶层 await，组件成为异步组件并交给 Suspense。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
