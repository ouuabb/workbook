# 验收单：v3-ref-basics

- 练习：`vue3-core/stages/02-reactivity/08-v3-ref-basics`
- 知识卡：VUE3-2.1.1 ref 是什么
- 验收版本：1

## 必过项

- [B1] 页面初始显示 `count：0`。
- [B2] 点击“加 1”后页面显示的 `count` 递增。
- [C1] 在 `<script setup>` 中从 `'vue'` 引入 `ref`，创建 `count = ref(0)`，在 `increment` 中通过 `count.value += 1` 修改值，不引入额外依赖，不改模板结构。

## 理解题

- [U1] 为什么数字这样的基本类型需要 `ref` 这层容器才能响应式？
  - 关键点：基本类型按值传递，无法直接拦截读写；`ref` 用对象容器包裹值，通过 `.value` 的 getter/setter 收集依赖和触发更新。
- [U2] 在脚本里读写 `ref` 必须经过哪个属性？
  - 关键点：`.value`；脚本中不会自动解包，只有模板（以及 reactive 属性等特定场景）会自动解包。

## 不检查

- 页面布局、配色、字体、按钮样式和额外装饰。
- 本练习没有要求的其他响应式 API 或额外依赖。
