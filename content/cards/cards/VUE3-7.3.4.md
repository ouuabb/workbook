## 概念

`$attrs` 会随着父组件更新而更新，但它本身不是响应式代理。父级重新渲染时，子组件跟着更新，模板里读到的值是最新的；可一旦把它放进 `computed` 或 `watch`，就建立不起依赖。

原因是 `$attrs` 只是一个普通对象，框架在更新时整体替换或改写它，却没有为每个键提供 getter 收集。计算属性第一次求值后缓存住，后面即使 attrs 变了也不会重算。

需要响应式时，把关心的字段声明成 prop，用 `watch(() => props.size)` 监听；或者接受“只在渲染时读取”的限制，不要在派生状态里依赖 attrs。这是排查属性更新问题时最容易忽略的一层。

## 最小示例

```vue
<script setup>
import { computed, useAttrs } from 'vue'
const attrs = useAttrs()
const size = computed(() => attrs.size || 'md')
const stale = computed(() => `computed 仍为 ${attrs.size || 'md'}`)
</script>

<template>
  <p :data-size='size'>直接读取：{{ attrs.size }}</p>
  <p>{{ stale }}</p>
</template>
```

父级把 `size` 从 `sm` 改成 `lg`，`computed` 不会重算，页面仍显示旧值；模板里直接写 `attrs.size` 反而会更新。

## 边界与常见错误

- 用 `computed` 读 `attrs.xxx`：没有依赖，父级更新后仍是旧值。
- 用 `watch(() => attrs.xxx)` 监听：回调永远不触发，因为读取时没有收集到响应式依赖。
- 解构 `const { size } = useAttrs()`：拿到的是快照，后续变化完全丢失。
- 在模板里直接读 `attrs.size` 看起来会更新，让人误以为它是响应式的，搬到脚本里就出问题。
- 把事件监听器从 `$attrs` 取出后存进变量，父级换监听器时变量还指向旧函数。

## 项目落点

- vue3 参考版 `vue3-project/src/components/EmptyState.vue`：不显式读取 `$attrs`，只靠默认透传把 class 合并到根元素，也没有把 attrs 写进任何 `computed`，规避了非响应式陷阱。
- vue3 参考版 `vue3-project/src/components/AppButton.vue`：需要参与逻辑的 `variant`、`disabled` 都声明成 prop，`$attrs` 只负责透传其余原生属性。
- vue3 练习版 `vue3-project-exercises/src/components/EmptyState.vue`：阶段 4 的对应练习，`@card VUE3-7.3.4` 标出“只在渲染期读取”的边界。
- vue2 对照 `vue2-project/src/components/AppPanel.vue`：Vue 2 的 `$attrs` 同样不是响应式，模板里能用、`computed` 里不能依赖，问题和 Vue 3 一致。

## 自测

1. `$attrs` 是响应式对象吗？
2. 想让某个透传属性参与计算，正确做法是什么？

<details>
<summary>参考答案</summary>

1. 不是。它随父级更新而更新，但没有为读取建立响应式依赖。
2. 把它声明成 prop，再用 computed 或 watch 基于 prop 计算。

</details>
