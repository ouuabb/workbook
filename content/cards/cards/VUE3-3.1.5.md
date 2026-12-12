## 概念

computed 的依赖由执行时真正读取的响应式属性决定，没读到的属性不会被追踪。只读 `collections.length` 就只依赖 length，集合内部的请求变化不会触发重算。

依赖在每次重新执行时重新收集：分支切换后，旧分支的依赖会被清掉，新分支的依赖才加入。

排查时先问「这段计算实际读到了哪些响应式属性」，再问「我期待它响应的，是不是其中某一个」。

## 最小示例

```vue
<script setup>
import { computed, reactive } from 'vue'

const store = reactive({
  collections: [
    { id: 'c1', name: '基础', requests: [{ id: 'r1' }] },
    { id: 'c2', name: '进阶', requests: [] },
  ],
})

// 依赖每个集合的 requests：增删请求都会重算
const requestCount = computed(() =>
  store.collections.reduce((sum, c) => sum + c.requests.length, 0),
)

// 只读 length：新增集合会重算，往集合里加请求不会
const collectionCount = computed(() => store.collections.length)
</script>

<template>
  <p>集合 {{ collectionCount }} 个，请求共 {{ requestCount }} 条</p>
  <button @click="store.collections[0].requests.push({ id: 'r2' })">加一条请求</button>
</template>
```

## 边界与常见错误

- 经 toRaw 读：`const raw = toRaw(store); computed(() => raw.collections.length)` 绕过 Proxy，依赖不收集，界面永远不更新。
- 只读 length：期望数字随请求数变化，实际加请求后不动，因为依赖里没有 requests。
- 解构 props：`const { item } = props` 拿到快照，之后的 `computed(() => item.title)` 不随父组件更新，应保留 `props.item`。
- 依赖普通变量：`computed(() => list)` 里 list 是模块级普通数组，永不失效，页面停在初始值。
- 条件分支漏依赖：`computed(() => (flag.value ? a.value : b.value))` 切到 false 后只依赖 b；若模板同时展示 a 与 b 的拼接，就会漏更新。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/views/CollectionsView.vue`：`requestCount` computed（:107）遍历每个集合的 `requests` 求和，依赖精确到集合内的数组。
- vue3 练习版 `starters/vue3-project-exercises/src/views/CollectionsView.vue`：阶段 3（集合 CRUD）的 `@todo` 要求实现请求计数，验收是给集合新增或删除请求后计数立即变化。
- vue2 对照 `starters/vue2-project/src/views/EnvironmentsView.vue`：`previewResult()` 写在 methods 里（:263），每次渲染都执行；Vue 2 的 computed 同样只追踪实际读取的属性，依赖精确这一点没变。

## 自测

1. computed 的依赖是怎么确定的？
2. 只读 length 的 computed 为什么不随内部数组变化？
3. toRaw 之后的数据为什么不能作为依赖？

<details>
<summary>参考答案</summary>

1. 由执行期间实际读取的响应式属性决定，每次重算重新收集。
2. 依赖只有 length 本身，往数组里加元素不改变 length，不会触发。
3. 读原始对象绕过了 Proxy，没有 getter 就没有依赖追踪。

</details>