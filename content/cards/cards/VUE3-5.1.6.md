## 概念

挂载顺序是深度优先、父在最后：父 `beforeMount` → 父渲染 → 子 `beforeMount` → 子 `mounted` → 父 `mounted`。所以父组件的 `onMounted` 执行时，所有子组件都已经挂载完成、真实 DOM 都可访问。

更新顺序是父先进、父后出：父 `beforeUpdate` → 子 `beforeUpdate` → 子 `updated` → 父 `updated`。父在知道子已更新后才算完成本轮，适合在父的 `updated` 里做跨子组件的对齐。

卸载顺序是父先进、父后出：父 `onBeforeUnmount` → 子 `onBeforeUnmount` → 子 `onUnmounted` → 父 `onUnmounted`。父的卸载钩子里子组件还在，不能假设子已经释放；反过来子组件清理时父的 DOM 也还在。

这条顺序决定了几个安全点：父可以在 `onMounted` 里用模板 ref 调子组件方法；子组件不要在 `mounted` 里读父的模板 ref（此时为 null）；父不要在 `onBeforeUnmount` 里关子组件的资源（子自己会清）。

## 最小示例

```vue
<script setup>
import { defineComponent, h, onBeforeMount, onMounted, ref } from 'vue'

const log = ref([])
const Child = defineComponent({
  setup() {
    onBeforeMount(() => log.value.push('子 beforeMount'))
    onMounted(() => log.value.push('子 mounted'))
    return () => h('p', '我是一个子组件')
  },
})

onBeforeMount(() => log.value.push('父 beforeMount'))
onMounted(() => log.value.push('父 mounted（子已就绪）'))
</script>

<template>
  <p>{{ log.join(' → ') }}</p>
  <Child />
</template>
```

## 边界与常见错误

- 子组件 `mounted` 里读父组件模板 ref：父还没挂载完，拿到 null。
- 父 `beforeMount` 里访问子实例：子还没创建，ref 为 null。
- 父 `onBeforeUnmount` 里以为子已卸载：子组件此时仍然存在，还在走自己的钩子。
- 父子各自在 `created`/`setup` 里发请求：发起顺序确定，但响应到达顺序不确定，需要显式等待。
- 在父 `mounted` 里同步改子组件内部状态：多触发一轮渲染，优先用 props 驱动。

## 项目落点

- 参考版 `starters/vue3-project/src/components/AppPanel.vue`：注释说明父 `setup` 先执行、父 `beforeMount` 先触发，`mounted` 要等所有子组件的 `mounted` 之后，卸载则是父先 `beforeUnmount`、子后 `unmounted`。
- 参考版 `starters/vue3-project/src/views/CollectionDetailView.vue`：页面在 `onMounted` 里读取列表组件的内部状态，依赖的正是「父挂载时子已就绪」。
- 练习版 `starters/vue3-project-exercises/src/components/AppPanel.vue`：阶段 9（生命周期与清理）补顺序注释与对应练习。
- Vue2 对照 `starters/vue2-project/src/views/CollectionDetailView.vue`：`mounted()` 里直接操作子组件与 DOM，注释写明父 `mounted` 时子组件已挂载。

## 自测

1. 父组件 `mounted` 与子组件 `mounted` 谁先？
2. 子组件在 `mounted` 里能否安全读取父组件的 DOM？
3. 卸载时父与子的 `onUnmounted` 谁先？

<details>
<summary>参考答案</summary>

1. 子先、父后；父 `mounted` 时所有子组件已挂载。
2. 不能。父尚未完成挂载，父的模板 ref 还是 null。
3. 子先、父后；父的卸载钩子里子组件还在。

</details>