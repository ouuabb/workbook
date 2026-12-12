## 概念

`const { count } = state` 是一次普通属性读取：代理的 getter 执行、返回当前值，此后这个局部变量与代理再无关系。

而响应式依赖建立在「对代理属性的访问」上。模板里绑定的是 `state.count` 这条路径，解构出来的却是值副本，所以改 `state.count` 页面不更新，改 `count` 更不会更新。

正解是 `toRefs(state)`：把每个属性包成仍指向原代理的 ref，再解构就保住了通路。

## 最小示例

```vue
<script setup>
import { reactive, toRefs } from 'vue'

const state = reactive({ count: 0, label: '请求' })

// 用 toRefs 解构，保住响应式
const { count, label } = toRefs(state)

function inc() {
  state.count += 1
}
</script>

<template>
  <p>{{ label }} {{ count }}</p>
  <button @click="inc">加一次</button>
</template>
```

## 边界与常见错误

- 直接解构：`const { count } = state; state.count++` 之后页面纹丝不动，控制台也没有任何警告，属于无声失效。
- 解构后想写回去：`count = 5` 报 `Assignment to constant variable.`；即便改用 `let`，改的也只是局部变量，状态与视图都不动。
- 形参解构：`function bump({ count }) { count++ }` 改的是形参副本，调用方的状态不受影响。
- 对非响应式对象用 toRefs：`toRefs(reactive(0))` 先触发 `value cannot be made reactive: 0`，随后访问 `.value` 拿到 `undefined`。
- 解构 ref 的本体：`const { value } = someRef` 得到普通值，模板里再绑定 `value` 永远不更新。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/views/DashboardView.vue`：`const { entries, stats } = storeToRefs(historyStore)`（:253），从 store 取数时用 storeToRefs 而不是直接解构 store，正是这条规则的落地。
- vue3 练习版 `starters/vue3-project-exercises/src/views/DashboardView.vue`：阶段 2（状态与持久化）的 `@todo` 明确写着「禁止 `const { entries } = historyStore`」，验收是新增请求后 Dashboard 的计数自动变化。
- vue2 对照 `starters/vue2-project/src/views/DashboardView.vue`：Vue 2 用 `computed: { entries() { return this.$store.state.history.entries } }` 取数，`this` 上挂的是整个 store，没有解构丢响应式的问题，但也拿不到 ref。

## 自测

1. 解构为什么丢响应式？
2. toRefs 做了什么？
3. 为什么 `count = 5` 会报错？

<details>
<summary>参考答案</summary>

1. 解构是一次 getter 读取，拿到的是值副本；依赖挂在代理的属性访问上，局部变量不再是那条访问路径。
2. 把每个属性包装成 ref，读写时转去访问原代理，因此解构后仍是响应式的。
3. 解构出的 `count` 是 `const` 原始值；它既改不了代理，又触发常量赋值错误。

</details>