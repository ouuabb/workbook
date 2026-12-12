## 概念

`reactive` 的入参必须是对象或集合：Object、Array、Map、Set、WeakMap、WeakSet。因为 Proxy 的 get/set 只能挂在对象上，原始值没有属性可以拦截。

传 number、string、boolean、null、undefined 时，函数不抛错，而是把值原样返回，开发模式打印 `[Vue warn] value cannot be made reactive: 0`。错误因此被推迟到「改了不更新」才暴露。

结论很直接：基础类型的状态用 ref，成组字段才交给 reactive。

## 最小示例

```vue
<script setup>
import { reactive, ref } from 'vue'

const boxed = reactive(0) // 返回 0 本身，永远不更新
const count = ref(0)
const form = reactive({ name: '未命名请求', method: 'GET' })
</script>

<template>
  <p>count {{ count }} · boxed {{ boxed }} · {{ form.method }} {{ form.name }}</p>
  <button @click="count++">自增</button>
</template>
```

## 边界与常见错误

- 拿返回值判断类型：`const boxed = reactive(0)` 之后 `boxed === 0` 为 `true`，控制台能看到 `value cannot be made reactive: 0`，但页面照样渲染出一个静态 0。
- 传 null/undefined：同样原样返回，`null.foo = 1` 立刻报 `TypeError: Cannot set properties of null`，比 reactive 的警告更难定位。
- 用 reactive 装单个标量：`reactive({ v: 0 })` 之后到处写 `s.v`，比 `ref(0)` 啰嗦，还容易被解构丢响应式。
- 传类实例：`reactive(new Counter())` 会被代理，但访问私有字段 `#count` 抛 `TypeError: Cannot read private member #count from an object whose class did not declare it`。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/stores/settings.js`：`theme`、`density`、`timeoutMs`、`historyLimit` 四个标量全部用 `ref` 声明（:51-54），只有聚合用的 `settingsStore` 走 reactive（:56-69），正好构成「标量走 ref、容器走 reactive」的对照。
- vue3 练习版 `starters/vue3-project-exercises/src/stores/settings.js`：阶段 10（设置与数据）的 `@todo` 要求新增 `historyLimit` 时用 ref 而非 reactive，验收是设置页滑动条能实时写回并持久化。
- vue2 对照 `starters/vue2-project/src/store/modules/settings.js`：Vue 2 的 `data()` 必须返回对象，Vue 遍历对象属性定义 getter/setter；若写成 `data: 0` 会警告 `[Vue warn]: data functions should return an object`，这是「只能收对象」的同源限制。

## 自测

1. reactive 能接受哪些类型？
2. 传 0 进去会发生什么？为什么是警告而不是报错？
3. 为什么基础类型状态要用 ref？

<details>
<summary>参考答案</summary>

1. Object、Array、Map、Set、WeakMap、WeakSet，也就是能被 Proxy 拦截的引用类型。
2. 原样返回 0，并在开发模式打印 `value cannot be made reactive: 0`；Vue 选择宽容处理，避免一个误用直接中断渲染。
3. ref 自带 get/set 的盒子（一个对象），能承载任意值；reactive 对原始值无属性可代理，只能放弃。

</details>