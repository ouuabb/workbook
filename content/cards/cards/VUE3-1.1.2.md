## 概念

`setup` 是组件实例创建过程中的第一个用户代码入口。Vue 先解析 `props` 和 `context`，再同步调用 `setup`，最后才执行 `beforeCreate`、`created` 等选项式钩子。此时组件实例还没有建立，模板也还没有渲染，所以 `setup` 处在一个「有输入、无实例、无 DOM」的窗口里。

这个时机决定了它能做什么：读取 `props`、`attrs`、`slots`，创建 `ref`/`reactive`，注册 `computed`、`watch` 和生命周期回调，都是安全的；访问 `this`、`$el`、`$refs` 或子组件实例则一定拿不到。需要 DOM 的初始化要放进 `onMounted`，需要等待更新后的 DOM 要放进 `onUpdated` 或 `nextTick`。

`setup` 每个组件实例只执行一次，后续更新不会重跑；被 `<KeepAlive>` 缓存的组件再次激活时也不会重跑。因此它适合放「初始化」，不适合放「每次进入都要执行」的逻辑。

## 最小示例

```vue
<script>
import { ref, onMounted } from 'vue'

export default {
  setup() {
    console.log('1 setup')
    const inputEl = ref(null)
    onMounted(() => {
      console.log('3 mounted')
      inputEl.value.focus()
    })
    return { inputEl }
  },
  beforeCreate() {
    console.log('2 beforeCreate')
  },
}
</script>

<template>
  <input ref="inputEl" placeholder="自动聚焦" />
</template>
```

控制台顺序是 `1 setup`、`2 beforeCreate`、`3 mounted`：`setup` 最早，但真正能操作 DOM 要等到挂载完成。

## 边界与常见错误

- 在 `setup` 里写 `this.$refs.input.focus()`：报 `TypeError: Cannot read properties of undefined (reading '$refs')`。实例尚未创建，`this` 是 `undefined`；应先用 `ref(null)` 声明，再在 `onMounted` 里访问。
- 在 `setup` 里执行 `document.querySelector('.toast')`：得到 `null` 或上一个页面的旧节点，因为本组件的模板还没挂载；查询 DOM 的代码要移到 `onMounted`。
- 把 `addEventListener`、`setInterval` 直接写在 `setup` 且不清理：每次进入组件都会多注册一份，切页后定时器仍在跑；注册放 `onMounted`，清理放 `onUnmounted`。
- 写 `async setup()` 但父级没有 `<Suspense>`：控制台报 `Component <Anonymous>: setup function returned a promise, but no <Suspense> boundary was found in the parent component tree.`，组件区域空白。
- 以为路由参数变化会重新执行 `setup`：同一路由组件被复用时 `setup` 不会重跑，`/collections/1` 切到 `/collections/2` 仍是旧状态；要用 `watch` 监听参数或 `onBeforeRouteUpdate`。

## 项目落点

- vue3 参考版 `vue-learning-lab/starters/vue3-project/src/components/ToastHost.vue`：`setup()`（L70）只调用 `useToast()`、记录 `typeof this`，不访问 DOM，注释明确写出它排在 `beforeCreate` 之前；模板用 `v-for="item in items"` 渲染提示队列。
- vue3 练习版 `vue-learning-lab/starters/vue3-project-exercises/src/components/ToastHost.vue`：第 9 阶段以 `@card` VUE3-1.1.2 出现，仅注释引用，不安排实现任务；落点注释说明 `setup` 在 `beforeCreate` 之前、此时不能访问实例与 DOM。
- vue2 对照 `vue-learning-lab/starters/vue2-project/src/main.js`：根实例的 `beforeCreate` 时 `data` 尚未初始化，`created` 时 `data` 可用但 DOM 未挂载；Vue 2 没有 `setup`，这两个钩子合起来最接近它的时机。

## 自测

1. `setup` 在哪个选项式钩子之前执行？此时能访问 `this.$refs` 吗？
2. 想让输入框在组件出现后自动聚焦，代码应放在哪里？
3. 父组件在 `setup` 中读取子组件模板 ref，为什么拿到的是 `null`？

<details>
<summary>参考答案</summary>

1. 在 `beforeCreate` 之前；不能，组件实例和 DOM 都还没建立。
2. 在 `setup` 中声明 `const inputEl = ref(null)`，把 `inputEl.value.focus()` 放进 `onMounted` 回调。
3. 父组件的 `setup` 先于子组件创建执行，此时子组件实例还不存在，要等 `onMounted` 之后才有值。

</details>