## 概念

reactive 默认是深层的。访问 `state.a.b` 时，getter 发现值还是个对象，就现场再包一层 reactive 并缓存，于是任意深度的读写都被追踪。

这就是集合里「集合 → 请求 → 键值对」三层结构可以直接改的原因：改最里层的字段，外层模板也能收到更新。

代价是惰性代理与额外内存：结构越大，被包成代理的对象越多。

## 最小示例

```vue
<script setup>
import { reactive } from 'vue'

const collection = reactive({
  name: '演示集合',
  requests: [{ name: '列出用户', method: 'GET' }],
})

function renameFirst() {
  // 两层嵌套，直接改也能触发更新
  collection.requests[0].name = `列出用户 ${Date.now() % 1000}`
}
</script>

<template>
  <p>{{ collection.name }} 共 {{ collection.requests.length }} 条</p>
  <p>{{ collection.requests[0].method }} {{ collection.requests[0].name }}</p>
  <button @click="renameFirst">改名</button>
</template>
```

## 边界与常见错误

- 拿原始对象做比较：`const raw = { id: 1 }; const s = reactive({ list: [raw] })` 之后 `s.list[0] === raw` 为 `false`、`s.list.indexOf(raw)` 返回 `-1`，因为元素已被包成代理，比较前要先 `toRaw`。
- 冻结的种子数据：`reactive({ list: Object.freeze([1, 2]) })` 之后 `s.list.push(3)` 抛 `TypeError: Cannot add property 2, object is not extensible`；改冻结对象的已有属性则静默无效。
- 整体替换深层节点：`s.list = [{ ... }]` 之后，之前保存的 `const first = s.list[0]` 成了孤儿引用，再改它页面不动。
- 给大数组全量套 reactive：上千条历史记录逐项代理，滚动时读取开销明显，纯展示的大对象可以留一份 `markRaw` 或用 shallowRef。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/stores/collections.js`：`reactive(createSeedCollections())`（:63）让三层结构直接可改；`updateRequest()` 用 `Object.assign(request, pick(patch, ...))`（:168-173）就地改深层字段，而不是替换整条请求。
- vue3 练习版 `starters/vue3-project-exercises/src/stores/collections.js`：阶段 3（集合 CRUD）的 `@todo` 要求实现 updateRequest，验收是编辑请求名后列表与详情同步刷新，不用手写刷新函数。
- vue2 对照 `starters/vue2-project/src/components/KeyValueEditor.vue`：Vue 2 对 data 里的嵌套数组/对象同样递归 `Object.defineProperty` 追踪，效果接近；但新增属性必须 `Vue.set`，Vue 3 的 Proxy 没有这个限制。

## 自测

1. 深层代理是什么时候创建的？
2. 为什么 `s.list.indexOf(raw)` 返回 `-1`？
3. 把冻结对象放进 reactive 会怎样？

<details>
<summary>参考答案</summary>

1. 惰性创建：只有访问到某个嵌套对象时才把它包成代理并缓存，之后重复访问复用同一个代理。
2. 元素在访问时已被包装，`raw` 与代理不是同一引用；需要先用 `toRaw(s.list[0])` 比较。
3. 代理仍会生成，但写入被目标拒绝：新增元素抛 `TypeError: ... object is not extensible`，改已有属性静默失败。

</details>