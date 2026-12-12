## 概念
`$slots` 是本次渲染收到的插槽函数集合：父级传了 `#footer`，`$slots.footer` 就是函数；没传，键不存在。用它包住外层容器，可以避免空操作区、空页脚留下边框与多余间距。

判断的是有没有传，不是内容是否为空。父级写了 `<template #footer><span v-if='show'>…</span></template>`，`show` 为假时插槽仍然存在，`$slots.footer` 为真，只是渲染结果为空；把 `v-if` 提到 `<template #footer>` 上才会真正移除这个插槽。

在模板里直接写 `v-if='$slots.footer'`。`<script setup>` 中没有 `this`，需要 `import { useSlots } from 'vue'`，再 `const slots = useSlots()`；父级更新后子组件重渲染，`slots` 会指向新的插槽集合。

`$slots` 不是响应式数据：不要在 `computed` 或 `watch` 里依赖它，也不要把 `const { footer } = useSlots()` 的解构结果长期保存——父级后来增删插槽，这个变量不会更新。

## 最小示例
```vue
<!-- src/components/CardBox.vue -->
<script setup>
import { useSlots } from 'vue'
const slots = useSlots()
</script>

<template>
  <article class='card-box'>
    <header v-if='slots.header'><slot name='header' /></header>
    <div class='card-box__body'><slot /></div>
    <footer v-if='slots.footer'><slot name='footer' /></footer>
  </article>
</template>
```
父级不传 `#footer` 时页脚整块不渲染；传一个空 `<template #footer>` 则会渲染空页脚。

## 边界与常见错误
- 在 `<script setup>` 里写 `v-if='this.$slots.footer'`：`this` 是 undefined，模板编译直接报错；改用 `useSlots()`。
- 解构 `const { footer } = useSlots()` 后父级才传页脚：`footer` 仍是 undefined，因为解构发生在 setup 时。
- 用 `$slots.footer()` 当条件：没传时调用会报错；传了但内容为空时返回空数组，仍然是真值。
- 把 `v-if` 写在插槽内容上，外层容器照样渲染：判断要放在容器元素上。
- 以为后备内容是 `$slots` 的一部分：后备只在子组件模板里渲染，不会出现在父级传入的 slots 中。

## 项目落点
- `vue3-project/src/components/AppPanel.vue`：17 行 `v-if='$slots.actions'` 决定操作区外框是否出现；27-32 行页脚同样处理；13 行 header 同时判断 `title` 与 `$slots.header`。
- `vue3-project/src/components/EmptyState.vue`：12 行 `v-if='$slots.default'`，只有父级塞了操作按钮才渲染底部动作区。
- 练习版第 8 阶段 `vue3-project-exercises/src/components/AppPanel.vue` 与 `EmptyState.vue`：按 spec §7 标 `@card VUE3-8.1.4`，练习是把 `v-if` 从内容挪到容器上，观察空壳是否消失。
- Vue2 对照：`vue2-project/src/components/EmptyState.vue` 用 `computed hasDefault() { return Boolean(this.$slots.default) }` 在渲染期求值；Vue 2 的 `$scopedSlots` 在 Vue 3 合并进 `$slots`，判断写法从 `this.$slots` 变为 `useSlots()`。

## 自测
1. 父级只写了 `<template #footer><span v-if='false'>x</span></template>`，子组件 `$slots.footer` 是真还是假？
2. 为什么 `const { footer } = useSlots()` 之后父级再传页脚，`footer` 仍然为空？
3. Vue 2 的 `$scopedSlots` 在 Vue 3 里去了哪里？

<details>
<summary>参考答案</summary>

1. 真。插槽函数存在，只是执行后渲染为空；判断有无与判断内容是否为空是两件事。
2. `useSlots()` 返回当前 slots 对象的引用，解构在 setup 执行时只取了一次快照，后续父级更新替换了对象，旧变量不会跟着变。
3. 合并进 `$slots`，Vue 3 不再区分普通插槽与作用域插槽的存储位置。

</details>