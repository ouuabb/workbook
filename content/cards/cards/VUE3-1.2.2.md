## 概念

两者能力等价：`<script setup>` 编译后仍然是一个 `setup()`，`ref`、`computed`、`watch`、生命周期钩子和组合式函数在两种写法里完全一样。区别在写法与编译产物，不在 API 本身。

普通 `setup()` 需要显式 `return` 一个对象，Vue 再把这个对象作为 `setupState` 暴露给模板；`<script setup>` 的顶层绑定由编译器直接写进渲染函数的作用域，不需要 `return`，模板引用也更直接。前者是运行时的对象代理，后者更接近普通变量引用。

约束也不同：`<script setup>` 不能写 `export default`（组件名等用 `defineOptions`），导入的组件自动注册，顶层 `await` 会变成异步 setup；普通 `setup()` 可以写在选项对象里，和 `data`、`methods` 等选项混用，但要自己维护 `return` 列表，漏一个模板就取不到。

## 最小示例

```vue
<script>
import { ref } from 'vue'

export default {
  setup() {
    const count = ref(0)
    // 普通 setup 必须显式 return，模板才能拿到 count
    return { count }
  },
}
</script>

<template>
  <button @click="count++">{{ count }}</button>
</template>
```

等价的 `<script setup>` 只需 `import { ref } from 'vue'` 加 `const count = ref(0)`，不写 `export default`，也不写 `setup()` 与 `return`；两种写法渲染结果相同。

## 边界与常见错误

- 普通 `setup()` 忘记 `return`：模板报 `Property "count" was accessed during render but is not defined on instance.`；这是两种写法最直观的差异，`script setup` 不存在这一步。
- 把 `return { count }` 原样搬进 `<script setup>`：编译报错 `[vue/compiler-sfc] 'return' outside of function.`，迁移时要删掉 `return`，只保留顶层声明。
- 以为 `script setup` 里可以用 `this`：两种写法都不能用，`this` 都是 `undefined`；这不是两者的区别，别把问题归错方向。
- 普通 `setup()` 返回的成员可以被父组件通过模板 ref 读到；`<script setup>` 默认关闭，父组件读不到，需要 `defineExpose` 显式导出。
- 在 `<script setup>` 中顶层 `await` 却没包 `<Suspense>`：组件进入异步 setup，控制台警告且不渲染；普通 `setup()` 写成 `async` 也一样，需要 Suspense 边界。

## 项目落点

- vue3 参考版：`vue-learning-lab/starters/vue3-project/src/App.vue` 用 `<script setup>`，顶层 `appMeta` 没有 `return`；同项目 `vue-learning-lab/starters/vue3-project/src/components/ToastHost.vue` 用普通 `setup()`，末尾显式 `return { items, seq, dismiss, thisType, isDev }`。两个文件正好构成对照。
- vue3 练习版 `vue-learning-lab/starters/vue3-project-exercises/src/App.vue`：第 1 阶段以 `@card` VUE3-1.2.2 出现，仅注释引用；落点注释对比两种写法，指出本文件用 `script setup`、`ToastHost.vue` 用普通 `setup()`，并说明前者不能 `export default`、不能用 `this`。
- vue2 对照 `vue-learning-lab/starters/vue2-project/src/App.vue`：Vue 2 只有选项对象，`data()` 的返回值、`computed`、`methods` 自动挂到实例，模板直接访问；它没有 `setup`，也没有这两种写法的选择。

## 自测

1. `<script setup>` 编译后还存在 `setup()` 吗？
2. 普通 `setup()` 漏写 `return` 会有什么现象？
3. 为什么 `script setup` 里不能写 `export default`？

<details>
<summary>参考答案</summary>

1. 存在；标签内代码会被编译进组件的 `setup()`，只是源码里不写出来。
2. 模板拿不到返回的成员，渲染时报 `Property "..." was accessed during render but is not defined on instance`。
3. 编译器要把顶层声明生成为 `setup()` 的内容，`export default` 会与它冲突；组件选项改用 `defineOptions`。

</details>