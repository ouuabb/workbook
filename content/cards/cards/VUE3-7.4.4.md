## 概念

`$refs` 和 `$parent` 都是直接拿组件实例的逃生舱。前者向下拿子组件，后者向上找父组件，它们绕过了 props 和 emit 这条显式通道，所以耦合更隐蔽。

Vue 3 更推荐模板 ref：在 `<script setup>` 里声明 `const panelRef = ref(null)`，模板写 `ref='panelRef'`，挂载后通过 `panelRef.value` 访问。子组件必须用 `defineExpose` 暴露方法，否则拿到的是空壳。

`$parent` 依赖组件树的实际层级。中间多包一层布局、加上 `Transition` 或 `KeepAlive`，父级就可能变成别人，代码在重构时静默失效。能用状态或事件解决时，不要向上抓实例。

模板 ref 的优点是生命周期清楚：挂载前是 null，卸载后自动清空，不需要手动断开引用。它适合一次性动作，不适合拿来做持续的数据同步。

## 最小示例

```vue
<script setup>
import { ref } from 'vue'
import ResponsePanel from './ResponsePanel.vue'

const panelRef = ref(null)
function scrollToTop() {
  panelRef.value?.scrollToTop()
}
</script>

<template>
  <button type='button' @click='scrollToTop'>回顶部</button>
  <ResponsePanel ref='panelRef' />
</template>
```

子组件里写 `defineExpose({ scrollToTop })`，父级才能调用到。

## 边界与常见错误

- 在 `onMounted` 之前访问 ref，拿到的是 null，模板还没渲染。
- `<script setup>` 的子组件没有 `defineExpose`，父级 ref 上没有任何方法。
- 把 `$refs` 当响应式数据放进 computed，它不会触发更新。
- 用 `$parent` 改父级状态，跳过了 emit，父级无法追踪是谁改的。
- 给组件包一层 `Transition` 或额外 div 后，`$parent` 指向变化，原代码直接报错。
- `v-for` 里的模板 ref 收集成数组，但官方不保证顺序与源数组一致。
- 把模板 ref 当成 props 的替代，父级直接调子组件内部方法，子组件改实现时调用方全要跟着改。

## 项目落点

- vue3 参考版 `vue3-project/src/views/RequestDetailView.vue`：声明 `const panelRef = ref(null)`，模板给 `<ResponsePanel ref='panelRef'>`，回顶时执行 `panelRef.value?.scrollToTop()`。
- vue3 参考版 `vue3-project/src/components/ResponsePanel.vue`：用 `defineExpose({ scrollToTop })` 只暴露滚动方法，内部状态不对外，边界清晰。
- vue3 练习版 `vue3-project-exercises/src/views/RequestDetailView.vue`：阶段 8「组件通信」的对应练习，`@todo VUE3-7.4.4` 标出模板 ref 的受控用法。
- vue2 对照 `vue2-project/src/views/RequestDetailView.vue`：不通过 `$parent` 调父级，改用本地方法和 `@pressed` 事件，保持单向数据流。

## 自测

1. 为什么 `$parent` 在重构时容易失效？
2. Vue 3 的 `<script setup>` 子组件如何把方法暴露给父级 ref？

<details>
<summary>参考答案</summary>

1. 它依赖实际组件层级，中间插入包装组件或过渡组件就会指向别的实例。
2. 在子组件里调用 `defineExpose({ 方法名 })`，父级通过模板 ref 访问。

</details>
