# 验收单：v3-setup-vs-script-setup

- 练习：`vue3-core/stages/01-setup/06-v3-setup-vs-script-setup`
- 知识卡：VUE3-1.2.2 script setup 与 setup 的区别
- 验收版本：1

## 必过项

- [B1] 两个组件初始都显示 `count：0`，点击各自“加 1”按钮后各自计数加 1，互不影响。
- [B2] `NormalCounter.vue` 通过普通 `setup()` 显式 `return { count, increment }` 暴露成员；`ScriptCounter.vue` 用 `<script setup>` 顶层声明成员且没有 `return` 或 `export default`，两者都能正常工作。
- [C1] 只补全 `NormalCounter.vue` 与 `ScriptCounter.vue` 的 TODO 部分，保持 `App.vue` 的模板结构不变，不引入额外依赖。

## 理解题

- [U1] 普通 `setup()` 漏写 `return` 时模板会出现什么现象？
  - 关键点：模板拿不到 `count` 和 `increment`，插值为空或 `undefined`，点击按钮不生效，并可能出现属性未定义警告。
- [U2] `<script setup>` 编译后是否仍然存在 `setup()`？
  - 关键点：存在；编译器把 `<script setup>` 顶层代码放进组件的 `setup()` 函数，并自动暴露顶层绑定。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的 `defineOptions`、组件通信或额外依赖。
