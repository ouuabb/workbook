## 概念

`toRef(source, key)` 返回一个转发器式的 ref：读 `.value` 等于读 `source[key]`，写 `.value` 等于写 `source[key]`，不产生新状态。

它和 toRefs 的分工很清楚：toRefs 批量取全部字段，toRef 只取一个。单个字段需要以 ref 形式交给子组件或 composable 时，用 toRef。

源是 reactive 对象时，得到的 ref 与源字段完全同步；源是普通对象时语法上仍可用，但没有响应式可言。

## 最小示例

```vue
<script setup>
import { reactive, toRef } from 'vue'

const draft = reactive({ name: '未命名集合', description: '' })
const name = toRef(draft, 'name')

function normalize() {
  name.value = name.value.trim() || '未命名集合'
}
</script>

<template>
  <input v-model="name" />
  <p>描述长度 {{ draft.description.length }} · 名称 {{ draft.name }}</p>
  <button @click="normalize">规范化名称</button>
</template>
```

## 边界与常见错误

- 源被整体替换：`draft = reactive({...})` 之后 `name` 仍指向旧对象，写 `name.value` 改的是幽灵数据，页面不刷新。
- 误以为 toRef 复制了一份值：`name.value = 'x'` 会同步改掉 `draft.name`，传参后容易在别处被意外修改。
- 对普通对象用：`toRef({ a: 1 }, 'a')` 不报错，但 `.value` 变化不触发任何更新，因为源不是响应式的，转发器再灵敏也没人订阅。
- 重复包装：`const { name } = toRefs(draft)` 已经得到 ref，再 `toRef(name, 'value')` 就是 ref 套 ref，`.value.value` 才能取值。
- 源字段被删：`delete draft.name` 之后 toRef 的读写都落到不存在的位置，取值 `undefined`、赋值只写进旧对象。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/views/CollectionDetailView.vue`：`const draftName = toRef(draft, 'name')`（:259）把草稿里的名称接到输入框，`syncDraft()` 中 `draftName.value = ...`（:271）再写回，避免整份草稿穿透到子组件。
- vue3 练习版 `starters/vue3-project-exercises/src/views/CollectionDetailView.vue`：阶段 3（集合 CRUD）的 `@todo` 要求「用 toRef 暴露名称字段，不要整体传草稿」，验收是改输入框后 store 里的集合名同步。
- vue2 对照 `starters/vue2-project/src/store/index.js`：Vue 2 用 `mapGetters(['collectionName'])` 把 store 字段映射进组件，作用相当于按字段转发，但依赖 Vuex 的响应式 getter，不存在 ref 这种可写盒子。

## 自测

1. toRef 与 toRefs 的差别？
2. toRef 会复制值吗？
3. 源不是响应式对象时，toRef 还有意义吗？

<details>
<summary>参考答案</summary>

1. toRef 取一个字段、返回单个 ref；toRefs 取全部字段、返回每个属性都是 ref 的对象。
2. 不会。读写都转发到源对象属性，改 `.value` 就是改源。
3. 语法上可用，但它只是转发器：源不响应式，`.value` 变化不会触发视图更新。

</details>