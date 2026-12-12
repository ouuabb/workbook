## 概念

`ref` 是 Vue 3 提供的响应式容器：它把任意值装进一个带 `.value` 属性的对象，并让 `.value` 的读写经过 getter/setter，从而被依赖追踪接管。装进去的值可以是数字、字符串、布尔、null，也可以是对象与数组。

之所以需要这层「盒子」，是因为基本类型本身无法被 Proxy 代理，Vue 拦不到对裸变量的赋值。ref 把「值变了」转换成「对象属性变了」，于是模板、`computed`、`watchEffect` 都能收到通知。

它最典型的用法是组件里的计数器、输入框绑定值、异步请求结果，以及需要整体替换的列表。

## 最小示例

```vue
<script setup>
import { ref } from 'vue'

const count = ref(0)
const keyword = ref('')

function increment() {
  count.value += 1
}
</script>

<template>
  <p>{{ count }}</p>
  <input v-model="keyword" />
  <button @click="increment">+1</button>
</template>
```

## 边界与常见错误

- 直接给变量重新赋值：`count = 1` 在 `const` 声明下抛 `TypeError: Assignment to constant variable.`；换成 `let` 后不报错，但模板仍指向旧盒子，页面不更新。
- 在脚本里漏写 `.value`：`count + 1` 得到字符串 `[object Object]1`，因为参与运算的是 RefImpl 对象而不是数字。
- 把 ref 直接序列化：`JSON.stringify(count)` 写进 localStorage 得到的是盒子内部结构，读回来不是数字。
- 以为模板也要写 `.value`：模板会再解包一次，`{{ count.value }}` 渲染成空白，控制台没有任何报错。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/views/DashboardView.vue`：`const lastBroadcast = ref(null)`（:259）保存最近一次广播，mitt 回调里用 `lastBroadcast.value = payload`（:285）整体替换，模板 `{{ lastBroadcast.method }}`（:383）读的就是解包后的对象。
- vue3 练习版 `starters/vue3-project-exercises/src/views/DashboardView.vue`：阶段 5（发送与响应）以 `@todo`/`@card` 标注，要求补上广播回调与 `lastBroadcast` 的赋值，验收是广播到达后卡片立即显示。
- vue2 对照 `starters/vue2-project/src/store/modules/settings.js`：Vuex `state` 里直接写 `theme: 'light'` 等普通属性，`mutations.update` 用 `Object.assign(currentState, patch)` 修改；Vue 2 初始化时递归 `Object.defineProperty` 把 data/state 变成访问器，值本身就在属性上，所以没有 ref 这层包装。

## 自测

1. 为什么 `ref(0)` 能触发更新，而 `let n = 0` 不能？
2. 模板里写 `{{ count.value }}` 会得到什么？
3. ref 与 `reactive(0)` 的本质区别是什么？

<details>
<summary>参考答案</summary>

1. ref 把值放进响应式对象，读写经过 getter/setter 完成依赖收集与派发；裸变量没有任何拦截，Vue 无从得知它变了。
2. 模板先对顶层 ref 自动解包，再对数字取 `.value`，结果是 `undefined`，页面空白且不报错。
3. `reactive(0)` 不生效：基本类型没有可拦截的属性，开发环境会告警并原样返回；ref 用一个对象属性承载值，所以能追踪。

</details>