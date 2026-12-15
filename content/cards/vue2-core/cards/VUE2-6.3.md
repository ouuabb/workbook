---
id: VUE2-6.3
title: ref 的封装边界与替代方案
series: 6
project_refs:
  - starters/vue2-project/src/components/AppInput.vue
  - starters/vue2-project/src/components/KeyValueEditor.vue
coverage_level: exercised
verification: 练习版 AppInput.vue:221 的 @todo；父组件调用 focus 而不直接操作内部 input
---

# VUE2-6.3 ref 的封装边界与替代方案

## 概念

- ref 会穿透组件封装，让父组件依赖子组件内部结构；能用 props/events 表达的关系不要用 ref。
- 需要暴露能力时，子组件提供**语义化方法**（`focus`、`validate`、`reset`），而不是让父组件拿 `$refs.inner` 自己操作。
- 多个组件需要同一能力时，用 mixin/指令/事件总线；跨层数据用 provide/inject 或 Vuex。
- ref 适合「一次性命令」；持续状态同步仍应走响应式数据流。

## 最小示例

```vue
<!-- MyInput.vue：只暴露语义化方法 -->
<template>
  <input ref="input" :value="value" @input="$emit('input', $event.target.value)" />
</template>

<script>
export default {
  name: 'MyInput',
  props: { value: { type: [String, Number], default: '' } },
  methods: {
    focus() {
      if (this.$refs.input) this.$refs.input.focus()
    },
    select() {
      if (this.$refs.input) this.$refs.input.select()
    }
  }
}
</script>
```

```js
// 父组件：只调用公开方法，不碰内部 input
export default {
  mounted() {
    if (this.autoFocus) this.$refs.search.focus()
  }
}
```

## 边界与常见错误

- 父组件写 `this.$refs.search.$refs.input.focus()` 会依赖子组件内部 ref 名，子组件重构即断。
- 子组件方法名变更不会报编译错，只在运行时暴露；团队要约定公开方法清单。
- 用 ref 做「子组件校验后回传」会绕过 v-model；校验结果应通过事件或 `validate()` 返回值表达。
- 在 `v-for` 列表中用 ref 批量操作，元素增删后数组会变化，需重新获取。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppInput.vue:221` 的 6.1.4 练习：只暴露 `focus()`/`select()`，父组件不直接访问内部 `$refs.input`。
- `starters/vue2-project/src/components/KeyValueEditor.vue` 通过 `input` 事件回传整体数组，不暴露内部行引用。

## 自测

1. 为什么父组件不应访问子组件的内部 ref？
2. 子组件要暴露能力时，推荐的 API 形态是什么？
3. 列表中的组件 ref 会随增删发生什么变化？

## 官方文档

- [Vue 2 API：ref](https://v2.cn.vuejs.org/v2/api/#ref)
- [Vue 2 指南：通过 Prop 向子组件传递数据](https://v2.cn.vuejs.org/v2/guide/components-props.html)
