## 概念

computed 带缓存：依赖不变时重复读取直接返回上次结果，不会重新执行 fn。普通函数（methods 或模板里直接调用的函数）则每次重渲染都执行一遍。

失效条件是依赖版本变化，不是时间。依赖不动，缓存就一直有效；依赖一变，下次读取重新计算。

缓存收益在大数据下最明显：过滤、排序、格式化 JSON 这类昂贵计算，放在 computed 里只算一次。

## 最小示例

```vue
<script setup>
import { computed, ref } from 'vue'

const count = ref(1)
const tick = ref(0)
let computedCalls = 0
let methodCalls = 0

const doubled = computed(() => {
  computedCalls += 1
  return count.value * 2
})

function doubledByMethod() {
  methodCalls += 1
  return count.value * 2
}
</script>

<template>
  <p>{{ doubled }} / {{ doubledByMethod() }} / count {{ count }}</p>
  <p>computed 执行 {{ computedCalls }} 次 · method 执行 {{ methodCalls }} 次</p>
  <button @click="count++">改 count</button>
  <button @click="tick++">只重渲染（{{ tick }}）</button>
</template>
```

## 边界与常见错误

- 读非响应式数据：`computed(() => Date.now())` 或读一个普通变量时，依赖永不过期，页面上永远是第一次的值。
- 模板里逐项调方法：列表里写 `{{ format(item) }}`，每次重渲染对整个列表调用一遍，几千条时明显卡顿；应改为 computed 预先算好。
- 以为有定时刷新：缓存没有 TTL，也没有「每隔几秒重算」的语义，需要刷新就得引入响应式依赖。
- 在 computed 里写副作用：副作用跟着缓存只执行一次，之后依赖变了才又执行，状态顺序难预测，调试时误以为是缓存「少算了」。
- 用方法替代 computed 做条件判断：`v-if="isExpensive()"` 每次渲染都执行；换成 computed 后依赖不变时零成本。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/stores/history.js`：`const filtered = computed(() => ...)`（:80）按 filters 过滤历史，模板反复渲染时不会重复过滤。
- vue3 练习版 `starters/vue3-project-exercises/src/stores/history.js`：阶段 6（历史与重放）的 `@todo` 要求实现 filtered computed，验收是输入筛选词实时过滤、清空恢复全量，切换路由回来不重复计算。
- vue2 对照 `starters/vue2-project/src/components/ResponsePanel.vue`：Vue 2 的 `prettyBody()` 若写在 methods 里，每次重渲染都会重新格式化整段 JSON；Vue 2 的 computed 同样带缓存，正确做法与 Vue 3 一致。

## 自测

1. computed 什么时候重新执行？
2. 缓存最大的收益是什么？
3. 为什么 `computed(() => Date.now())` 永远显示同一时间？

<details>
<summary>参考答案</summary>

1. 依赖变化后、下一次被读取时；依赖不变则一直复用缓存。
2. 避免在每次重渲染中重复执行昂贵计算，例如过滤、排序、格式化大段 JSON。
3. Date.now() 不是响应式依赖，永远不会使缓存失效。

</details>