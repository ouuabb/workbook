## 概念

排查按三层走。第一层确认数据是否还经过代理：解构、`Object.assign({}, state)` 浅拷贝、`JSON.parse(JSON.stringify(state))` 往返、把 reactive 重赋值，都会产生普通对象。

第二层确认容器是否支持：reactive 只收对象，数组索引不会自动解包 ref。

第三层确认层级：ref 套 ref、reactive 里套 ref、toRefs 后再 toRef，都会让 `.value` 层数对不上。

运行时可以用 `isRef`、`isReactive`、`toRaw` 验证真实身份，比盯页面更快。

## 最小示例

```vue
<script setup>
import { isReactive, isRef, reactive, ref, toRaw } from 'vue'

const state = reactive({ count: 0 })
const boxed = ref(0)
const { count } = state // 丢响应式的典型写法

const report = [
  `state isReactive: ${isReactive(state)}`,
  `count isRef: ${isRef(count)}`,
  `boxed isRef: ${isRef(boxed)}`,
  `toRaw(state).count: ${toRaw(state).count}`,
]
</script>

<template>
  <p>{{ state.count }} / {{ boxed }}</p>
  <ul>
    <li v-for="line in report" :key="line">{{ line }}</li>
  </ul>
</template>
```

## 边界与常见错误

- 解构后的 `count` 是 number：`isRef(count)` 为 `false`、`isReactive(count)` 也为 `false`，两个都 false 就说明已经把响应式弄丢了。
- 序列化往返：`JSON.parse(JSON.stringify(state))` 得到普通对象，赋回去后追踪彻底消失，且没有任何警告。
- 浅拷贝：`const snapshot = { ...state }` 之后模板绑定 `snapshot.count`，它永远是初始值快照。
- 数组索引：`arr[0]` 若是 ref，取值不自动解包，`isRef(arr[0])` 为 `true`，模板渲染出 `[object Object]`。
- props 解构：`const { item } = props` 拿到普通值，父级更新后子组件不再刷新；要么一直写 `props.item`，要么 `toRef(props, 'item')`。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/stores/index.js`：`describeReactivityPitfalls()`（:87-93）返回一份清单，逐条列出项目里踩过的四种丢响应式写法，新人接手先读这份清单。
- vue3 练习版 `starters/vue3-project-exercises/src/stores/index.js`：阶段 2（状态与持久化）的 `@todo` 要求把该清单补全为验收项，验收是四个反例都能在自测里被点名。
- vue2 对照 `starters/vue2-project/src/views/HistoryView.vue`：Vue 2 的经典失效是「新增属性不触发更新」与「数组下标赋值不触发」，要靠 `Vue.set` 或 `this.$set` 补救；Vue 3 的失效类型换成了本文这几类。

## 自测

1. 排查的三个先后顺序是什么？
2. 怎么快速验证一个变量是不是 ref 或 reactive？
3. Vue 2 与 Vue 3 的失配类型有何不同？

<details>
<summary>参考答案</summary>

1. 先查是否经过代理（解构、拷贝、重赋值），再查容器是否支持（原始值、数组索引），最后查层级（ref 套 ref）。
2. `isRef(x)`、`isReactive(x)`；检查对象上的 `__v_isRef`、`__v_isReactive` 标记同样有效。
3. Vue 2 失配在「新增属性、数组下标赋值」，要 Vue.set；Vue 3 有了 Proxy，这两类消失，换成解构、整体重赋值、双重容器。

</details>