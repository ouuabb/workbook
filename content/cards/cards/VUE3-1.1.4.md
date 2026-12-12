## 概念

`setup` 返回一个普通对象，Vue 把这个对象的键放进组件的 `setupState`，模板渲染时就能按名字取到它们。模板里写 `{{ count }}`，实际查找的是返回对象里的 `count`；不返回的成员，模板看不见。

返回值里的 `ref` 会被自动解包：模板中 `count` 直接是数字，不需要写 `count.value`；`computed` 也一样。但在 `setup` 函数体内仍然要写 `.value`，因为那里拿到的是 Ref 对象本身。自动解包只发生在模板这一层，且只对返回对象的顶层属性生效。

返回函数可以直接绑定到事件，例如 `@click="increment"`，不需要手动 `bind(this)`，函数闭包已经能访问 `setup` 里的状态。若返回的是一个函数而不是对象，Vue 会把它当成渲染函数，这是另一种用法，不再是「把数据交给模板」。

## 最小示例

```vue
<script>
import { ref, computed } from 'vue'

export default {
  setup() {
    const count = ref(0)
    const double = computed(() => count.value * 2)

    function increment() {
      count.value++
    }

    return { count, double, increment }
  },
}
</script>

<template>
  <button @click="increment">{{ count }} × 2 = {{ double }}</button>
</template>
```

`return` 里的三个键分别对应模板中的 `count`、`double`、`increment`；少任何一个，模板访问时都会得到 `undefined` 并给出警告。

## 边界与常见错误

- 忘记 `return` 或键名拼错：控制台报 `[Vue warn]: Property "count" was accessed during render but is not defined on instance.`，按钮上的数字变成空白。
- 在模板里写 `{{ count.value }}`：`count` 已被解包成数字，数字没有 `value` 属性，渲染结果是空白；`.value` 只该出现在脚本里。
- `return` 一个普通变量 `let count = 0`：点击后脚本里的值变了，模板却不更新，因为普通变量不是响应式的；应使用 `ref` 或 `reactive`。
- `return` 一个函数，例如 `return () => h('div', count.value)`：Vue 把它当渲染函数，`<template>` 整块被忽略，页面只显示函数返回的内容。
- 返回对象里嵌套 `ref`，例如 `{ user: { name: ref('Ada') } }`：只有顶层属性自动解包，`user.name` 仍是 Ref 对象。插值看似正常，但 `user.name === 'Ada'` 得到 `false`，`user.name + '!'` 得到 `[object Object]!`；要解包需写 `user.name.value` 或用 `reactive` 包住 `user`。

## 项目落点

- vue3 参考版 `vue-learning-lab/starters/vue3-project/src/components/ToastHost.vue`：`setup()` 末尾 `return { items, seq, dismiss, thisType, isDev }`，模板里 `v-for="item in items"`、`{{ seq }}` 都没有写 `.value`，直接验证了返回值进入模板与顶层 ref 自动解包。
- vue3 练习版 `vue-learning-lab/starters/vue3-project-exercises/src/components/ToastHost.vue`：第 9 阶段以 `@card` VUE3-1.1.4 出现，仅注释引用；落点注释说明返回对象的键进入模板作用域、ref 在模板中自动解包。
- vue2 对照 `vue-learning-lab/starters/vue2-project/src/main.js`：Vue 2 在 `data()` 中返回的对象、`computed` 与 `methods` 会自动挂到实例上，模板直接按名字访问，不存在 `setup` 返回值这一步。

## 自测

1. `setup` 返回的 `ref`，在模板和脚本中分别怎么写？
2. 模板报 `Property "xxx" was accessed during render but is not defined on instance`，最常见的原因是什么？
3. `setup` 返回一个函数会发生什么？

<details>
<summary>参考答案</summary>

1. 模板直接写 `count`，Vue 自动解包；脚本里写 `count.value`。
2. `setup` 没有返回该成员，或返回对象的键名与模板里用的名字不一致。
3. Vue 把这个函数当作组件的渲染函数，`<template>` 不再生效，页面由该函数的返回值决定。

</details>