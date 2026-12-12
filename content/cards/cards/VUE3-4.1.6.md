## 概念

要监听对象的某个属性，源写成一个函数：`watch(() => draft.value.url, cb)`。这个函数会在依赖收集阶段被执行一次，它读到的每个响应式属性都会被登记，因此只有 `url` 变化才触发回调，改 `draft.value.method` 不会打扰它。

这是比 `deep: true` 精确得多的写法：依赖面小、不遍历整个对象，回调里的 new/old 还是原始值（字符串、数字），可以直接比较。代价是你必须自己对字段，字段改名或挪到别处时 watcher 会静默失效。

对 `ref` 包着的对象，getter 里要写 `.value`；对 `reactive` 对象直接写字段名。路由参数、props 的属性同理，都可以用 getter 精确监听。

## 最小示例

```vue
<script setup>
import { ref, watch } from 'vue'

const form = ref({ url: '', method: 'GET' })
const tip = ref('')

watch(
  () => form.value.url,
  (next, prev) => {
    tip.value = `URL 从「${prev}」改成「${next}」`
  },
)
</script>

<template>
  <input v-model="form.url" placeholder="URL" />
  <select v-model="form.method"><option>GET</option><option>POST</option></select>
  <p>{{ tip || '只监听 URL，换方法不会触发' }}</p>
</template>
```

## 边界与常见错误

- 写成 `watch(form.value.url, cb)`：传进去的是当下的字符串常量，watcher 永远等不到变化。
- getter 里漏了 `.value`：读到的是 ref 对象而不是值，依赖收集不到，回调也不触发。
- getter 里访问可能为 `undefined` 的深层属性：`() => props.request.url` 在 request 还没传进来时直接抛错。
- 用字符串路径 `'form.url'`：那是 Vue 2 的写法，Vue 3 只接受值、getter 或数组。
- 字段被删除时：getter 读取会触发回调，但 new 是 `undefined`，回调里要能兜住。

## 项目落点

- 参考版 `starters/vue3-project/src/views/RequestDetailView.vue`：`watch(() => route.params.requestId, () => { stopDirtyWatch(); draft.value = createDraft(request.value); dirty.value = false; stopDirtyWatch = createDirtyWatcher(); reset() })` —— 同一个组件实例被复用，`onMounted` 只发生一次，只有监听路由参数才能感知切换。
- 练习版 `starters/vue3-project-exercises/src/views/RequestDetailView.vue`：阶段 4（请求编辑与表单）的路由参数同步练习落在该文件。
- Vue2 对照 `starters/vue2-project/src/views/RequestDetailView.vue`：`watch: { '$route.params.requestId'() { this.loadDraft() } }`，Vue 2 用点号路径字符串精确监听嵌套字段，比 deep 遍历整个 `$route` 省。

## 自测

1. 监听 `form.value.url` 的正确源写法是什么？
2. 为什么不用 `deep: true` 监听整个 form？
3. 路由参数变化时 `onMounted` 能替代 watch 吗？为什么？

<details>
<summary>参考答案</summary>

1. `() => form.value.url`：传函数，Vue 在执行时收集它读到的依赖。
2. deep 会遍历并监听所有字段，任何修改都触发；getter 只依赖读到的字段，还能拿到可靠的原始旧值。
3. 不能。组件被复用时不会重新挂载，`onMounted` 只执行一次，路由参数变化只有 watcher 能感知。

</details>