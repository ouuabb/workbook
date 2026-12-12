## 概念

`ref(obj)` 不会复制对象。它把对象交给 `reactive` 处理，`.value` 里存的是 reactive 返回的代理对象。所以 ref 装对象时同时具备两种能力：`.value` 的整体替换，以及内部属性的深层追踪。

因此两种写法都能触发更新：深层修改 `draft.value.params.push(...)`，整体替换 `draft.value = next`。ref 只是外面那层可替换的盒子，里面的对象已经是响应式的。

需要记住副作用：`draft.value` 与原对象不是同一引用，依赖比较、缓存、序列化时都要用代理这一侧。

## 最小示例

```vue
<script setup>
import { ref } from 'vue'

const draft = ref({ url: '/get', params: [] })

function addParam() {
  draft.value.params.push({ key: 'page', value: '1' })
}

function replaceAll() {
  draft.value = { url: '/post', params: [] }
}
</script>

<template>
  <p>{{ draft.url }} · {{ draft.params.length }} 个参数</p>
  <button @click="addParam">加参数</button>
  <button @click="replaceAll">换请求</button>
</template>
```

## 边界与常见错误

- 混淆代理与原对象：`const raw = { url: '/get' }; const d = ref(raw)` 之后 `d.value === raw` 为 `false`，改 `raw.url` 不触发更新，改 `d.value.url` 才触发。
- 先拿局部引用再整体替换：`const params = draft.value.params; draft.value = next` 之后 `params` 指向旧数组，再 push 只会写进幽灵数据，页面不动。
- 直接把 ref 传给接口：`fetch('/api', { body: JSON.stringify(draft) })` 序列化出的是带 `_value`、`__v_isRef` 的盒子，后端收到的字段全错，应传 `draft.value`。
- 以为只追踪 `.value` 的替换：内部其实是深代理，对代理调用 `structuredClone(draft.value)` 会抛 `DataCloneError`，因为 Proxy 不可结构化克隆。

## 项目落点

- vue3 参考版 `starters/vue3-project/src/views/RequestDetailView.vue`：`const draft = ref(createDraft(request.value))`（:365）把整份请求草稿当成可整体替换的单位；编辑时 `draft.value.params`（:372）直接改深层字段，发送时再读 `draft.value`（:465）。
- vue3 练习版 `starters/vue3-project-exercises/src/views/RequestDetailView.vue`：阶段 4（请求编辑与表单）以 `@todo`/`@card` 标注，要求用 ref 包整份草稿，并在保存时整体替换。
- vue2 对照 `starters/vue2-project/src/store/modules/collections.js`：等价写法是在 `state` 里直接放集合数组，Vue 2 在 store 构造时递归 `Object.defineProperty` 代理深层字段；没有 ref 这层盒子，也就不存在 `.value` 与原对象不一致的问题。

## 自测

1. `ref({})` 内部把对象交给了谁？
2. 为什么改原始对象不更新、改 `draft.value.xxx` 会更新？
3. 整体替换与深层修改能同时使用吗？

<details>
<summary>参考答案</summary>

1. 交给 `reactive`，`.value` 里存的是 reactive 返回的 Proxy。
2. 页面依赖建立在代理的 getter 上，只有经过代理的读写才会收集与派发；原始对象没有被代理。
3. 能。ref 的 setter 负责整体替换，内部代理负责深层修改，两条路径互不冲突。

</details>