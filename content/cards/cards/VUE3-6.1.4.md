## 概念

`<script setup>` 组件默认是封闭的：父组件通过模板 ref 只能看到 `defineExpose({ ... })` 里列出的成员。选项式组件没有这层墙，父组件能摸到它的 data 与 methods；组合式 API 把「公开什么」变成需要显式声明的决定。

它定义的是组件的公开契约。该暴露的是行为——`focus`、`open`、`close`、`validate`、`scrollToTop`——而不是内部状态本身。父组件需要数据时，应该收事件或读 props，而不是伸手进去拿。

契约一旦发布，调用方就会依赖它。改名、删方法等同于破坏性变更，必须同时修改所有调用点，最好补一条用例固定住行为。

不暴露时父组件仍有 `$el`、`$props`、`$parent` 等内建属性可用；要访问根 DOM 用 `$el` 就够了，不必为此开接口。暴露面越窄，重构越自由。

## 最小示例

```vue
<script setup>
import { defineComponent, h, ref } from 'vue'

const boxRef = ref(null)

const SearchBox = defineComponent({
  setup(props, { expose }) {
    const el = ref(null)
    const text = ref('')
    function focus() { el.value?.focus() }
    function clear() { text.value = ''; focus() }
    expose({ focus, clear }) // 只对外开两个动作
    return () => h('input', {
      ref: el,
      value: text.value,
      onInput: (e) => { text.value = e.target.value },
      placeholder: '子组件内部状态对外不可见',
    })
  },
})
</script>

<template>
  <button @click="boxRef?.focus()">聚焦</button>
  <button @click="boxRef?.clear()">清空</button>
  <SearchBox ref="boxRef" />
</template>
```

## 边界与常见错误

- 把内部 ref 直接 expose：父组件拿到 `.value` 就能改，状态出现两个写入方。
- 以为 `<script setup>` 顶层变量自动暴露：恰恰相反，默认全封闭，从 Vue 2 迁过来最容易踩。
- 在 `onMounted` 或普通函数里调用 `defineExpose`：编译宏只能在顶层，放在别处不生效或直接报错。
- 暴露的方法依赖 DOM：父组件在 `beforeMount` 里调用时元素还不存在。
- 暴露十几个方法：接口过宽，说明组件承担了太多职责，该拆分或改用 props/插槽。

## 项目落点

- 参考版 `starters/vue3-project/src/components/ResponsePanel.vue`：`defineExpose({ scrollToTop, scrollToTopAfterUpdate })` 只放两个命令式方法，内部结果、折叠状态、复制逻辑一概不暴露。
- 参考版 `starters/vue3-project/src/views/RequestDetailView.vue`：父组件调 `panelRef.value?.scrollToTop()`，只依赖契约里的名字。
- 练习版 `starters/vue3-project-exercises/src/components/ResponsePanel.vue`：阶段 5（发送与响应）补 expose 声明与父层调用。
- Vue2 对照 `starters/vue2-project/src/components/AppInput.vue`：`focus()` 是普通方法，父组件 `this.$refs.input.focus()` 直接可调，无需显式暴露——迁移到 Vue 3 时要补 `defineExpose`。

## 自测

1. `<script setup>` 组件的默认暴露面是什么？
2. 应该暴露状态还是行为？为什么？
3. `defineExpose` 能写在 `onMounted` 里吗？

<details>
<summary>参考答案</summary>

1. 默认什么也不暴露，只有 `$el` 等内建属性可见。
2. 行为。暴露状态会让父组件成为第二个写入方，破坏单向数据流。
3. 不能。它是编译宏，只能在组件顶层调用一次。

</details>