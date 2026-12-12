## 概念

`deep: true` 让 watcher 递归遍历源对象，把内部每一层属性都登记成依赖：改 `draft.value.url`、往 `draft.value.params` 里 push 一行，都会触发回调。不加 deep 时，ref 只在 `.value` 换引用时通知，内部修改悄无声息。

需要注意的是两类对象默认值不同：`reactive()` 返回的对象天然是深层代理，`watch(reactiveObj, cb)` 不写 deep 也能收到嵌套变化；`ref({ ... })` 的深层代理只影响读取，watcher 的依赖收集仍是浅层的，所以必须显式 `deep: true`。

代价是遍历：deep 会在建立时走一遍整棵对象，之后每次变化都要比较，对象越大越明显。能写成 `() => draft.value.url` 的 getter 就别用 deep 监听整个草稿。

deep 还带来一个语义后果：回调里的 old 与 new 是同一个引用，想判断「哪里改了」得自己存快照或逐字段对比。

## 最小示例

```vue
<script setup>
import { reactive, ref, watch } from 'vue'

const draft = ref({ url: '', params: [] })
const dirty = ref(false)

watch(draft, () => {
  dirty.value = true
}, { deep: true })
</script>

<template>
  <input v-model="draft.url" />
  <button @click="draft.params.push({ key: 'a', value: '1' })">加参数</button>
  <p>{{ dirty ? '有未保存修改' : '尚无修改' }}</p>
</template>
```

## 边界与常见错误

- 对 `ref` 里的对象只加浅层 watch：改内部字段时 dirty 永远不亮，界面看起来「没反应」，其实是没监听。
- 反过来给 reactive 对象再套 `deep: true`：功能上没问题，但等于声明了「我不知道依赖什么」，开销白付。
- deep 监听大数组（上百条历史记录）：每次新增一条都要遍历比较，应改成监听长度或版本号。
- 用 deep 监听 props 对象：父组件每次重建对象都触发，且子组件若在回调里改 props 会直接报只读警告。
- 程序性写入也会触发：保存时把 store 的值灌回 draft，dirty 立刻又被点亮，需要 stop 后赋值再重建 watcher（见 4.1.8）。

## 项目落点

- 参考版 `starters/vue3-project/src/views/RequestDetailView.vue`：`createDirtyWatcher()` 返回 `watch(draft, () => { dirty.value = true }, { deep: true })` —— draft 的顶层引用一直没变，用户改的是 `draft.value.url`，不 deep 就收不到，未保存标记也就不会亮。
- 练习版 `starters/vue3-project-exercises/src/views/RequestDetailView.vue`：阶段 4（请求编辑与表单）的脏检查练习落在该文件。
- Vue2 对照 `starters/vue2-project/src/views/SettingsGeneralView.vue`：`this.$watch('currentSettings', this.syncDraft, { deep: true, immediate: true })`，Vue 2 对对象必须显式 deep，否则只比较引用。

## 自测

1. 为什么 `watch(draft, cb)` 在 `draft.value.url` 变化时不触发？
2. 监听 reactive 对象需要写 deep 吗？为什么？
3. deep 监听大对象有什么性能代价？更省的做法是什么？

<details>
<summary>参考答案</summary>

1. 默认浅层依赖收集，只看 `.value` 的引用是否变化；内部字段修改不改变引用。
2. 不需要。`reactive()` 返回深层代理，读取任何嵌套字段都会登记依赖。
3. 建立时要遍历整棵对象，每次变化都要比较；改成 getter 精确依赖，或监听一个显式的版本号/长度。

</details>