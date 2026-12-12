## 概念

把 `ref` 放在组件标签上，得到的是组件实例（`ComponentPublicInstance`），而不是 DOM。拿到实例就能调用子组件主动暴露的方法，用来触发一次「命令式动作」。

典型用途：让输入框聚焦、让面板滚回顶部、触发表单校验或重置、通知图表组件按新尺寸重画。这些都是「数据已经对，只差一个动作」的场景。

时机上要晚于子组件挂载：父组件的 `mounted` 一定晚于子组件的 `mounted`，所以在父 `onMounted` 里调用子是安全的；反过来在父 `beforeMount` 里调用，实例还是 `null`。

和数据流的边界要分清：父可以命令子「做事」，但不该通过 ref 改子的响应式状态。状态一旦有两个写入方，调试和测试都会变复杂——这类需求应该走 props 与 emit。

## 最小示例

```vue
<script setup>
import { defineComponent, h, ref } from 'vue'

const fieldRef = ref(null)

const Field = defineComponent({
  setup(props, { expose }) {
    const el = ref(null)
    expose({ focus: () => el.value?.focus() })
    return () => h('input', { ref: el, placeholder: '子组件里的输入框' })
  },
})

function focusField() {
  fieldRef.value?.focus()
}
</script>

<template>
  <button @click="focusField">让子组件聚焦</button>
  <Field ref="fieldRef" />
</template>
```

## 边界与常见错误

- 子组件没有 `defineExpose`：实例上看不到自定义方法，调用直接报「不是函数」。
- 在子组件还没挂载时调用：得到 `null`，或调用到已被卸载的旧实例。
- 用 ref 改子组件内部状态：绕过 props/emit，子组件无法知道数据从哪来。
- 子组件被 `v-if` 切走再切回：拿到的是新实例，旧引用失效。
- 子组件的方法是异步的（如等待动画）：调用后立刻读结果会读到中间态，应让方法返回 Promise。

## 项目落点

- 参考版 `starters/vue3-project/src/views/RequestDetailView.vue`：`const panelRef = ref(null)` 接到 `<ResponsePanel ref="panelRef">`，`watch(result, ..., { flush: 'post' })` 里调用 `panelRef.value?.scrollToTop()`。
- 参考版 `starters/vue3-project/src/views/DashboardView.vue`：`quickInput` 持有 `<AppInput>` 实例，`onMounted` 里经 `$el` 聚焦——如果组件暴露了 `focus`，也可以直接调用。
- 练习版 `starters/vue3-project-exercises/src/views/RequestDetailView.vue`：阶段 5（发送与响应）补响应到达后的滚动复位。
- Vue2 对照 `starters/vue2-project/src/views/DashboardView.vue`：`this.$refs.recentPanel` 直接拿到子组件实例，调用它的方法，无需声明暴露。

## 自测

1. 组件上的模板 ref 得到什么？
2. 为什么在父 `onMounted` 里调用子方法是安全的？
3. 能不能通过 ref 直接改子组件的内部状态？为什么？

<details>
<summary>参考答案</summary>

1. 组件公开实例，能访问 `defineExpose` 暴露的方法与属性。
2. 父的 `mounted` 晚于所有子组件的 `mounted`，子实例已就绪。
3. 技术上可以（若暴露了对象），但不该做：数据会出现第二个写入方，破坏单向数据流。

</details>