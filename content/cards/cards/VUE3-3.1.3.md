## 概念

computed 是值，method 是行为。computed 在模板里当属性用、带缓存；method 每次被调用都执行，适合带参数的计算和事件处理。

判断标准：结果只依赖响应式状态、且不需要参数，用 computed；需要传参（按 id 查记录、格式化每条数据的耗时）或由用户事件触发，用 method。

模板里调用 method 同样会收集依赖，但它没有缓存。父组件每次重渲染，整个列表的格式化函数就再跑一遍。

## 最小示例

```vue
<script setup>
import { computed, ref } from 'vue'

const entries = ref([
  { id: 1, ok: true, ms: 120 },
  { id: 2, ok: false, ms: 1500 },
])

const total = computed(() => entries.value.length)
const okCount = computed(() => entries.value.filter((e) => e.ok).length)
const successRate = computed(() =>
  total.value === 0 ? 0 : Math.round((okCount.value / total.value) * 100),
)

function formatDuration(ms) {
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)}s` : `${ms}ms`
}
</script>

<template>
  <p>成功率 {{ successRate }}%</p>
  <ul>
    <li v-for="e in entries" :key="e.id">{{ e.id }} · {{ formatDuration(e.ms) }}</li>
  </ul>
</template>
```

## 边界与常见错误

- 用 method 做聚合：模板写 `{{ successRate() }}`，每次重渲染都把 entries 再遍历一遍，几百条以上能明显感到卡顿。
- 给 computed 传参：`computed((x) => x * 2)` 的参数不是响应式依赖，模板里 `{{ doubler(3) }}` 报 `TypeError: doubler is not a function`。
- computed 里调用 method：语法合法，但 method 里的副作用会跟着缓存只跑一次，调试时误以为「方法没被调用」。
- 在 method 里改状态做渲染：method 每次渲染都执行，内部写 `list.value.push(...)` 会形成 `Maximum recursive updates exceeded`。
- 把方法写成箭头函数挂在模块级：`methods` 里用箭头函数拿不到 `this`，读 store 时得到 `undefined`。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/views/HistoryView.vue`：`statusLabel`（:286）与 `durationLabel`（:290）是 methods，因为每条记录要传参格式化；成功率这类聚合值放在 store 的 computed 里。
- vue3 练习版 `starters/vue3-project-exercises/src/views/HistoryView.vue`：阶段 6（历史与重放）的 `@todo` 要求状态标签与耗时格式化写成带参方法、聚合值用 computed，验收是切换筛选时列表文案正确、总数不重复计算。
- vue2 对照 `starters/vue2-project/src/views/HistoryView.vue`：同一文件里 `successRate` 写成 `computed`、`successRateByMethod` 写成 `methods`（:304），「聚合 vs 带参」的取舍在两个版本里完全一致。

## 自测

1. 什么时候应该用 method 而不是 computed？
2. 模板里 `{{ format(x) }}` 有什么性能问题？
3. computed 里调用普通函数合法吗？

<details>
<summary>参考答案</summary>

1. 需要传参、或由事件触发且不需要缓存的逻辑，例如按记录格式化、处理点击。
2. 每次重渲染都会调用一遍，列表越大越慢，且没有缓存保护。
3. 合法，返回值就是 computed 结果；但函数内不要写副作用，它读取的响应式属性也会成为依赖。

</details>