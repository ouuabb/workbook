## 概念

`setup` 里的 `this` 是 `undefined`，原因有两层：Vue 调用它时是普通函数调用，没有绑定任何调用者；而单文件组件编译出的 ES 模块默认处于严格模式，普通调用下的 `this` 不会退化成全局对象，只会保持 `undefined`。

这也是设计使然。`setup` 执行时组件实例还没建好，实例上的 `$emit`、`$attrs`、`$refs`、`$router` 都尚不存在。Vue 把能力放进了参数和导入的函数里：第一个参数是 `props`，第二个参数提供 `emit`、`attrs`、`slots`、`expose`；路由、store 等通过 `useRouter()`、`useStore()` 这类组合式函数获取。

所以判断标准很简单：凡是选项式写法里的 `this.$xxx`，在 `setup` 里都没有直接对应物，必须换成参数、组合式函数或自己创建的状态。把 `this` 当成「还没轮到」而等待它出现，只会一直拿到 `undefined`。

## 最小示例

```vue
<script>
import { ref } from 'vue'

export default {
  setup(props, { emit }) {
    const thisType = typeof this
    const count = ref(0)

    function add() {
      count.value++
      emit('change', count.value)
    }

    return { thisType, count, add }
  },
}
</script>

<template>
  <button @click="add">{{ thisType }} / {{ count }}</button>
</template>
```

模板会显示 `undefined / 0`。事件没有走 `this.$emit`，而是用第二个参数的 `emit`；状态由 `ref` 自己创建，不依赖实例。

## 边界与常见错误

- 在 `setup` 里写 `this.$emit('save')`：报 `TypeError: Cannot read properties of undefined (reading '$emit')`。改用 `setup(props, { emit })` 里的 `emit`，或在 `<script setup>` 中用 `defineEmits`。
- 在 `setup` 里写 `this.$refs.input`：同样报 `Cannot read properties of undefined (reading '$refs')`。模板 ref 要先用 `ref(null)` 接住，等 `onMounted` 后再读。
- 把 `methods` 里的代码原样搬进 `setup`：在 `methods` 中 `this` 指向实例，搬过来后变成 `undefined`，报错位置看起来像「Vue 3 不支持 this」，实际是调用上下文变了。
- 在 `setup` 里写 `this.$router.push('/history')`：报 `Cannot read properties of undefined (reading '$router')`；应导入 `useRouter()` 并在 `setup` 中调用。
- 认为箭头函数能救回 `this`：箭头函数捕获的是模块顶层的 `this`，严格模式下仍是 `undefined`；不要在这上面绕路。

## 项目落点

- vue3 参考版 `vue-learning-lab/starters/vue3-project/src/components/ToastHost.vue`：`setup()` 中 `const thisType = typeof this` 把 `undefined` 直接返回给模板显示，注释说明数据只能来自参数、组合式函数或自建状态；本文件用 `useToast()` 取得提示队列，而不是 `this.$toast`。
- vue3 练习版 `vue-learning-lab/starters/vue3-project-exercises/src/components/ToastHost.vue`：第 9 阶段以 `@card` VUE3-1.1.3 出现，仅注释引用；落点注释解释 `this` 为 `undefined` 是普通调用加严格模式的结果，并指向 `useToast()` 这条取数路径。
- vue2 对照 `vue-learning-lab/starters/vue2-project/src/main.js`：Vue 2 的 `this` 在 `beforeCreate`、`created` 等钩子里指向根实例，`this.$router`、`this.$store` 可直接用；选项式写法没有「setup 里 this 为 undefined」这一层。

## 自测

1. 为什么 `setup` 里的 `this` 是 `undefined`，而不是 `window`？
2. 在 `setup` 中触发自定义事件，正确写法是什么？
3. 在 `setup` 中获取 DOM 元素，应该走哪条路径？

<details>
<summary>参考答案</summary>

1. Vue 以普通函数方式调用 `setup`，没有绑定调用者；SFC 编译产物是严格模式模块，普通调用的 `this` 保持 `undefined`。
2. 使用第二个参数 `{ emit }`，或 `<script setup>` 中的 `defineEmits`；不能写 `this.$emit`。
3. 用 `ref(null)` 声明模板 ref，在 `onMounted` 回调中通过 `.value` 访问；不能在 `setup` 顶层直接读 DOM。

</details>