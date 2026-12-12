## 概念

把 ref 放进 reactive 对象的属性时，读写这个属性由 reactive 的 get/set 统一接管：读时解包，写时如果原值是 ref 就写进它的 `.value`，并保留 ref 身份。

于是 `state.seq += 1` 等价于 `state.seq.value += 1`，`state.items.push(...)` 也不用写 `.value`；但单独拿出来的 ref 仍按普通规则走。

这样设计是为了同时满足两件事：容器内访问保持简单，跨模块或 hook 返回时又能共享同一个盒子。

## 最小示例

```vue
<script setup>
import { reactive, ref } from 'vue'

const state = reactive({
  items: [],
  seq: ref(0),
})

function pushToast(message) {
  state.seq += 1
  state.items.push({ id: `toast_${state.seq}`, message })
}
</script>

<template>
  <p>{{ state.items.length }} 条 · 序号 {{ state.seq }}</p>
  <button @click="pushToast('已保存')">提示</button>
</template>
```

## 边界与常见错误

- 从 reactive 里解构 ref 属性：`const { seq } = state` 之后 `seq` 仍是 ref，脚本里必须 `seq.value`；模板里它又变成顶层绑定会自动解包，同一个变量两套写法，最容易漏。
- 以为数组元素也解包：`reactive([ref(0)])` 的 `arr[0]` 仍是 ref，模板写 `{{ arr[0] }}` 渲染成 `[object Object]`，数组索引访问不做 unref。
- 用新 ref 替换旧 ref：`state.seq = ref(9)` 换掉了盒子本身，别处持有的旧 ref 永远读到旧值，两个入口各走各的。
- 把 `toRefs(state)` 的结果再存回 reactive：等价于 ref 套 ref，读出来的仍是盒子，`.value` 层级要重新数一遍。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/composables/useToast.js`：`const state = reactive({ items: [], seq: ref(0) })`（:35-42），`push()` 里直接 `state.seq += 1`（:70）和 `state.items.push(...)`，全靠容器内解包省掉 `.value`。
- vue3 练习版 `starters/vue3-project-exercises/src/composables/useToast.js`：阶段 8（组件通信）以 `@todo`/`@card` 标注，要求实现共享的 toast 状态与 push/dismiss，验收是多个组件同时弹出的提示共用一列序号。
- vue2 对照 `starters/vue2-project/src/store/modules/environments.js`：Vuex `state` 里 `activeId`、`environments` 直接存普通值，读写都是 `state.activeId`；Vue 2 没有 ref，也就没有「容器内自动解包」这层机制。

## 自测

1. `state.seq += 1` 展开后等价于什么？
2. 从 state 解构出来的 `seq` 还是 ref 吗？脚本里要写 `.value` 吗？
3. 数组里放 ref 会自动解包吗？

<details>
<summary>参考答案</summary>

1. 等价于 `state.seq.value += 1`，reactive 的 set 把新值写回原 ref。
2. 是 ref。脚本里必须写 `seq.value`；模板里它成为顶层绑定，又会自动解包。
3. 不会。数组索引访问不做 unref，`arr[0]` 仍是 RefImpl，需要手动 `.value`。

</details>