## 概念

`computed(fn)` 返回一个只读 ref，值是 fn 根据依赖算出来的。依赖变化时它被标记为脏，下次读取才重新计算，所以既是响应式的又是惰性的。

它表达的是「派生」：数据源头另有其人，computed 只负责换算。因此不应该在 fn 里写副作用，也不应该手动给它赋值。

ref 与 computed 的分工可以记成：ref 是我写什么就是什么，computed 是别人变了我跟着变。

## 最小示例

```vue
<script setup>
import { computed, ref } from 'vue'

const method = ref('GET')

const tone = computed(() => {
  if (method.value === 'GET') return 'green'
  if (method.value === 'POST') return 'orange'
  return 'red'
})

const label = computed(() => method.value.toUpperCase())
</script>

<template>
  <span :style="{ color: tone }">{{ label }}</span>
  <button @click="method = 'POST'">切到 POST</button>
</template>
```

## 边界与常见错误

- 在 fn 里改状态：`computed(() => { count.value += 1; return count.value })` 会触发 `Maximum recursive updates exceeded` 警告并卡死渲染。
- 当函数调用：模板里写 `{{ tone() }}` 报 `TypeError: tone is not a function`；computed 本身就是值，模板自动解包，脚本里才写 `.value`。
- 写成异步：`computed(async () => await fetch(url))` 返回的是 Promise，模板渲染成 `[object Promise]`，且永远不会按依赖刷新。
- 提前解构依赖：`const { count } = state; computed(() => count)` 的依赖在定义时就丢了，之后永远不重算。
- 手动赋值：`tone.value = 'blue'` 抛 `Write operation failed: computed value is readonly`。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/components/RequestMethodBadge.vue`：`const tone = computed(() => ...)`（:41）与 `const label = computed(() => ...)`（:51），徽章的颜色和文字全部由 method 派生，组件本身不存状态。
- vue3 练习版 `starters/vue3-project-exercises/src/components/RequestMethodBadge.vue`：阶段 8（组件通信）的 `@todo` 要求用两个 computed 派生 tone 与 label，验收是切换请求方法后徽章样式即时变化。
- vue2 对照 `starters/vue2-project/src/views/DashboardView.vue`：Vue 2 用 `computed: { stats() { return ... } }`（:240）定义派生值，模板直接写 `{{ stats }}`；机制同样是惰性缓存，只是挂在选项对象上。

## 自测

1. computed 返回的是什么？
2. 为什么不能在 computed 里发请求？
3. `{{ tone() }}` 为什么会报错？

<details>
<summary>参考答案</summary>

1. 一个只读 ref，值由依赖计算得出，读取时才求值。
2. computed 必须同步且无副作用；发请求既产生副作用，又通常返回 Promise，模板拿不到值。
3. computed 返回的不是函数而是 ref；模板自动解包后应直接写 `{{ tone }}`，加括号等于调用字符串。

</details>