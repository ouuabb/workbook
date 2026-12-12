## 概念

`setup` 是组合式 API 的组件入口函数。Vue 3 在创建组件时先调用它，再进入选项式生命周期；它负责声明响应式状态、计算属性、监听器与生命周期钩子，并返回模板需要使用的成员。它解决的是「同一个功能的代码被 data/computed/methods/watch 拆散」的问题，让相关逻辑能写在一起。

## 最小示例

```vue
<script>
import { ref, onMounted } from 'vue'

export default {
  setup() {
    const count = ref(0)
    function increment() {
      count.value++
    }
    onMounted(() => console.log('mounted'))
    // 返回对象里的键会进入模板作用域
    return { count, increment }
  },
}
</script>

<template>
  <button @click="increment">{{ count }}</button>
</template>
```

## 边界与常见错误

- 在 `setup` 里用 `this` 读 data/props：此阶段组件实例还没建好，`this` 是 `undefined`，应改用参数 `props`、`context`。
- 忘记 `return`：模板拿不到变量，运行时报 `Property "xxx" was accessed during render but is not defined`。
- 直接把 `setup` 写成 `async` 却没有外层 `<Suspense>`：组件不会渲染，异步 setup 必须由 Suspense 边界接管。
- 以为 `return` 的 ref 在脚本里也能省略 `.value`：自动解包只发生在模板和 reactive 容器里。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/App.vue`：应用壳在 `setup` 中初始化主题、读取当前路由并挂载全局提示；这是整条数据流的入口层。
- vue3 练习版 `starters/vue3-project-exercises/src/App.vue`：阶段 1 要求补全应用壳的状态与生命周期注册，验收标准是主题切换与提示宿主可用。
- vue2 对照 `starters/vue2-project/src/App.vue`：Vue 2 没有 `setup`，等价入口是 `beforeCreate`/`created` 加 `data`，响应式状态放在 `data()` 返回值里。

## 自测

1. `setup` 在哪个生命周期钩子之前执行？
2. `setup` 返回的 ref 在模板里需要写 `.value` 吗？为什么？
3. 为什么不能在 `setup` 里用 `this.$router`？

<details>
<summary>参考答案</summary>

1. 在 `beforeCreate` 之前执行，此时组件实例尚未创建。
2. 不需要。模板编译器会自动解包顶层 ref；脚本里仍要写 `.value`。
3. `setup` 阶段实例未建立，`this` 为 `undefined`；路由要通过 `useRouter()` 或参数 `context` 获取。

</details>