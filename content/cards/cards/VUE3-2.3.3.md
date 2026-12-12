## 概念

`toRefs(obj)` 把对象的每个属性转成 ref，返回一个普通对象；每个 ref 读写都转发到源属性，所以解构之后仍是响应式的。

最常见的用法在组合式函数里：内部维护一个 reactive 容器，返回值用 `{ ...toRefs(state), push }` 展开，调用方解构得到的是 ref 而不是快照。

要注意返回的新对象本身不是代理：只有每个 ref 与源保持同步，整个对象不会。

## 最小示例

```vue
<script setup>
import { reactive, toRefs } from 'vue'

const state = reactive({ total: 0, lastUrl: '' })

// 对外暴露时展开，解构不会丢响应式
const { total, lastUrl } = toRefs(state)

function record(url) {
  state.total += 1
  state.lastUrl = url
}
</script>

<template>
  <p>{{ total }} 次 · 最近 {{ lastUrl || '无' }}</p>
  <button @click="record('/get')">记一次</button>
</template>
```

## 边界与常见错误

- 把返回值当普通对象写：`const refs = toRefs(state); refs.total = 5` 只是替换了对象里那个 ref 引用，`state.total` 不变，页面也不动。
- 模板里多乘一层：解构出的 `total` 是 ref，模板会自动解包，写成 `{{ total.value }}` 反而渲染成空或报错。
- 新增字段不同步：`state.extra = 1` 之后，先前 toRefs 的结果里没有 `extra`，想全量同步就得重新 toRefs。
- 对 ref 用 toRefs：`toRefs(ref(0))` 返回空对象，因为 ref 内部值不在可枚举属性上；要拿单个字段应直接用 `.value` 或 toRef。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/composables/useToast.js`：返回 `{ ...toRefs(state), push, dismiss }`（:111），调用方 `const { items } = useToast()` 解构后仍是响应式，同时还能拿到 push 方法。
- vue3 练习版 `starters/vue3-project-exercises/src/composables/useToast.js`：阶段 8（组件通信）的 `@todo` 要求 hook 返回值用 toRefs 展开，验收是两个组件各自解构后共享同一份 toast 列表。
- vue2 对照 `starters/vue2-project/src/store/index.js`：Vue 2 用 `mapState`、`mapGetters` 把 store 字段映射进组件 computed，是「注入响应式引用」的等价手法；但 Vue 2 没有 ref，因此也没有 toRefs。

## 自测

1. toRefs 返回的是什么？
2. 为什么 hook 里常写 `return { ...toRefs(state) }`？
3. 为什么 `toRefs(ref(0))` 是空对象？

<details>
<summary>参考答案</summary>

1. 一个普通对象，键与源相同，每个值都是指向原属性的 ref。
2. 调用方解构拿到的是 ref 而非值快照，响应式得以保留；展开后还能一并返回函数。
3. toRefs 只遍历对象的可枚举自有属性，ref 的当前值藏在内部字段里，不在可枚举属性上。

</details>