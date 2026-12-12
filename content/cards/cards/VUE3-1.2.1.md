## 概念

`<script setup>` 是单文件组件的编译期语法糖。写在标签里的顶层代码会被编译进组件的 `setup()` 函数，编译产物的行为和手写 `setup()` 一致，但源码里不再出现 `export default`、`setup()` 和 `return`。

它最大的变化是「顶层声明自动暴露」：顶层 `const`、`function`、`import` 进来的组件，模板都能直接使用，不需要逐个写进 `return`，也不需要 `components` 注册。`defineProps`、`defineEmits`、`defineExpose`、`defineOptions` 这些编译器宏同样直接在顶层调用，不需要 import。

它仍然是组件级的：每个组件实例执行一次，不是全局脚本；一个 `.vue` 文件只能有一个 `<script setup>`。它也可以和普通 `<script>` 共存，普通块用来放命名导出或宏表达不了的选项。

## 最小示例

```vue
<script setup>
import { ref } from 'vue'

const props = defineProps({
  step: { type: Number, default: 1 },
})

const count = ref(0)

function increment() {
  count.value += props.step
}
</script>

<template>
  <button @click="increment">{{ count }}</button>
</template>
```

这里没有 `export default`，也没有 `return`：`count` 和 `increment` 在顶层声明后直接进入模板；`props` 由 `defineProps` 声明，父组件传 `step` 即可控制每次增加多少。

## 边界与常见错误

- 在 `<script setup>` 里写 `export default`：编译报错 ``<script setup> cannot contain ES module exports.``，需要组件名等选项时改用 `defineOptions`。
- 模板里用了 `<AppButton>` 却忘记 `import`：控制台报 `[Vue warn]: Failed to resolve component: AppButton`；自动注册只针对已经导入的组件。
- 顶层写 `let count = 0` 并直接自增：模板不更新，因为 `script setup` 不会把普通变量变成响应式；要显式使用 `ref` 或 `reactive`。
- 顶层使用 `await` 却没有 `<Suspense>`：组件变成异步 setup，控制台警告 `setup function returned a promise, but no <Suspense> boundary...`，页面不渲染。
- 以为顶层变量默认能被父组件通过模板 ref 访问：`script setup` 组件默认关闭，需要 `defineExpose` 显式导出。

## 项目落点

- vue3 参考版 `vue-learning-lab/starters/vue3-project/src/App.vue`：文件以 `<script setup>` 开头，顶层 `const appMeta = reactive(...)` 与 `provide('appMeta', appMeta)` 没有 `return`，模板却直接使用 `AppShell`、`ToastHost`，两个组件也只是 import 而未注册。
- vue3 练习版 `vue-learning-lab/starters/vue3-project-exercises/src/App.vue`：第 1 阶段以 `@card` VUE3-1.2.1 出现，仅注释引用；落点注释说明顶层声明自动暴露、不需要 `setup()` 与 `return`，并指向 `appMeta` 与 `provide` 两处。
- vue2 对照 `vue-learning-lab/starters/vue2-project/src/App.vue`：Vue 2 只有 `<script>` 加 `export default { name, components, provide }` 的选项对象，没有 `script setup`；组件必须先注册，模板才能使用。

## 自测

1. `<script setup>` 需要手写 `setup()` 和 `return` 吗？为什么？
2. 模板里用到的子组件，为什么常常不需要在 `components` 里注册？
3. 在 `<script setup>` 里想设置组件名，应该用什么？

<details>
<summary>参考答案</summary>

1. 不需要；标签内代码会编译进 `setup()`，顶层声明自动暴露给模板。
2. 因为子组件已经在 `<script setup>` 顶部 `import`，编译器会把它登记为模板可用的组件。
3. 用 `defineOptions({ name: '...' })`；不能写 `export default`。

</details>