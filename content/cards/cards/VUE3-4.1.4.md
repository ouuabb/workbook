## 概念

`watch` 默认惰性：建立时只在内存里登记依赖，不执行回调。`{ immediate: true }` 让它在建立的那一刻先同步跑一次回调，此时 `newValue` 是源的当前值、`oldValue` 是 `undefined`。

它真正解决的是重复代码：一个「把 store 里的数据复制进本地草稿」的同步函数，既要用于首次进入页面，又要用于之后切换 id，写成 `immediate: true` 就只用写一处。不用 immediate 的写法要在 setup 顶层再手动调用一次同一个函数，思路一样，只是显式。

时机很关键：immediate 的首次执行发生在 setup 期间，DOM 还没挂载，模板 ref 是 `null`，父组件也还没渲染。所以「初始化必须读 DOM」的场景不能用 immediate 代替 `onMounted`。

## 最小示例

```vue
<script setup>
import { reactive, ref, watch } from 'vue'

const source = ref({ name: '旧名字' })
const draft = reactive({ name: '' })

watch(
  source,
  (collection) => {
    draft.name = collection.name
  },
  { immediate: true },
)
</script>

<template>
  <input v-model="draft.name" />
  <button @click="source = { name: '另一个集合' }">切换数据源</button>
</template>
```

## 边界与常见错误

- 用 immediate 做需要 DOM 的初始化：首次执行时组件还没挂载，`ref.value` 是 `null`，应在 `onMounted` 里做。
- 在 watch 之前使用它立即回调里要写的 computed 或 ref：首次回调会在声明处执行，后面的绑定还不存在，把源和依赖都提到 watcher 上面。
- 以为 immediate 只执行一次：它执行一次后会继续随源变化触发；只要「跑一次」的初始化直接调用函数更清楚。
- 在 immediate 回调里不判空 `oldValue`：首轮是 `undefined`，`prev.id` 之类的读取会抛错。
- 依赖了 props 里的对象却监听 props 本身：父组件还没传值时首次回调读到空值，源要写成能兜底的 getter。

## 项目落点

- 参考版 `starters/vue3-project/src/views/CollectionDetailView.vue`：`watch(collection, () => { syncDraft(); pendingDelete.value = false }, { immediate: true })`，首次进入与从集合 A 切到集合 B 复用同一段 `syncDraft()`；注释特别说明 collection 是整对象替换，浅层 watch 就够、不需要 deep。
- 练习版 `starters/vue3-project-exercises/src/views/CollectionDetailView.vue`：阶段 3（集合 CRUD）的草稿同步练习落在该文件。
- Vue2 对照 `starters/vue2-project/src/views/SettingsGeneralView.vue`：在 `created()` 里 `this.stopSettingsWatch = this.$watch('currentSettings', this.syncDraft, { deep: true, immediate: true })`，Vue 2 的 `$watch` 第三个参数同样支持 immediate。

## 自测

1. 不加 immediate 时，watch 回调什么时候第一次执行？
2. immediate 的首次执行发生在哪个阶段？能不能在里面读模板 ref？
3. 什么场景下「显式调用一次同步函数」比 immediate 更好？

<details>
<summary>参考答案</summary>

1. 源第一次变化时；建立 watcher 不会触发回调。
2. 发生在 setup 执行期间、组件挂载之前，因此模板 ref 还是 `null`，不能读 DOM。
3. 需要在初始化时区分「首次」与「后续」、或初始化要读 DOM / 依赖尚不存在的场景，显式调用更可控。

</details>