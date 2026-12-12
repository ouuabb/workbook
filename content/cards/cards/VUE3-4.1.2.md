## 概念

watch 的第一个参数决定「什么算变化」。Vue 3 接受四类源：ref（比较 `.value` 的引用是否换了）、reactive 对象（隐式深层，任何嵌套字段变化都触发，但回调里新旧值是同一个代理）、getter 函数（回调里读到哪些属性就依赖哪些，最适合对象属性）、以及由前三者组成的数组（任一变化触发，回调收到两个按序排列的数组）。此外 watchEffect 返回的 runner 也是合法源，用于「等某个副作用重跑完再做事」。

选源只有一条判断：能写成 getter 就别用「整对象 + deep」。getter 只依赖你真正读到的字段，开销可控；deep 会遍历整个对象，结构一大就变慢。

数组源的回调签名是 `([nextA, nextB], [prevA, prevB])`，顺序与源数组一致；源里混用 ref 与 getter 时，getter 的返回值就是回调里对应的那一项。

## 最小示例

```vue
<script setup>
import { reactive, ref, watch } from 'vue'

const keyword = ref('')
const filters = reactive({ method: 'all', okOnly: false })

watch(keyword, (next) => console.log('关键字', next))
watch(() => filters.method, (next, prev) => console.log(prev, '→', next))
watch([keyword, () => filters.okOnly], ([kw, okOnly]) => {
  console.log('筛选:', kw || '空', okOnly)
})
</script>

<template>
  <input v-model="keyword" />
  <select v-model="filters.method"><option>all</option><option>get</option></select>
  <label><input v-model="filters.okOnly" type="checkbox" /> 只看成功</label>
</template>
```

## 边界与常见错误

- 直接传 reactive 对象：回调里 `next === prev`，因为拿到的都是同一个 Proxy；要比对前后值得自己存快照。
- getter 里访问可能为 undefined 的深层字段：依赖收集阶段就会抛错，整条 watcher 建不起来，先判空或写可选链。
- 把 Vue 2 的字符串路径 `'a.b'` 当源传进来：Vue 3 把它当函数调用，直接报错；Vue 3 只认值、getter 或数组。
- 数组源里放 reactive 对象：它依然是隐式深层监听，等于给性能埋雷，能拆成 getter 就拆。
- 以为数组源的回调参数是一整个对象：其实是两个数组，解构顺序错了就会把筛选值读反。

## 项目落点

- 参考版 `starters/vue3-project/src/views/HistoryView.vue`：`watch([() => filters.value.method, () => filters.value.keyword], () => { expandedId.value = '' })`，数组源任一条件变化就收起展开的记录。
- 参考版 `starters/vue3-project/src/views/EnvironmentsView.vue`：`watch(() => environments.activeId, (nextId, prevId) => …)`，getter 源精确到单个字段。
- 练习版 `starters/vue3-project-exercises/src/views/HistoryView.vue`：阶段 6（历史与重放）的筛选练习落在该文件：改条件要收起详情，而不是重新请求。
- Vue2 对照 `starters/vue2-project/src/views/EnvironmentsView.vue`：`this.$watch(() => this.all.map((e) => e.id).join('|'), cb)`，Vue 2 只接受字符串路径或函数源，没有数组源，多值必须自己拼成可比较的原始值。

## 自测

1. 哪一类源可以只看对象里的单个字段，又不用 deep？
2. 监听 reactive 对象时，为什么新旧值相同？
3. 数组源的回调参数长什么样？

<details>
<summary>参考答案</summary>

1. getter 函数，例如 `() => draft.url`，它只收集回调执行时读到的依赖。
2. 回调拿到的始终是同一个 Proxy 引用，内部字段变了但引用没变，所以 `next === prev`。
3. 两个数组：`([新值1, 新值2], [旧值1, 旧值2])`，顺序与源数组一一对应。

</details>