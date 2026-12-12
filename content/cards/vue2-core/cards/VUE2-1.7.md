---
id: VUE2-1.7
title: 自定义指令
series: 1
project_refs:
  - starters/vue2-project/src/components/AppInput.vue
  - starters/vue2-project/src/views/RequestDetailView.vue
coverage_level: referenced
verification: 对照 Vue 2「自定义指令」文档；在 AppInput 中找自动聚焦/点击外部的原生实现并思考指令替代
---

# VUE2-1.7 自定义指令

## 概念

- Vue 2 指令用 `Vue.directive(name, options)` 全局注册，或组件 `directives: { name: options }` 局部注册。
- 钩子：`bind`、`inserted`、`update`、`componentUpdated`、`unbind`；参数为 `el`、`binding`、`vnode`、`oldVnode`。
- `binding.value` 是表达式值，`binding.arg` 是 `v-foo:arg` 的 arg，`binding.modifiers` 是修饰符对象。
- 指令适合直接操作 DOM 的横切逻辑：聚焦、点击外部、权限隐藏、拖拽；不要用它替代组件状态。

## 最小示例

```js
// src/directives/focus.js
export default {
  inserted(el, binding) {
    if (binding.value !== false) {
      el.focus()
    }
  },
  update(el, binding) {
    if (binding.value && binding.oldValue === false) {
      el.focus()
    }
  }
}
```

```vue
<template>
  <input v-focus="autoFocus" v-model="value" />
</template>

<script>
import focus from '@/directives/focus'

export default {
  name: 'AutofocusInput',
  directives: { focus },
  props: { value: { type: String, default: '' }, autoFocus: Boolean }
}
</script>
```

## 边界与常见错误

- `bind` 时元素可能还没插入文档，聚焦要放 `inserted`。
- 指令名不要用 `v-` 前缀注册；模板里才写 `v-focus`。
- 钩子里的 `this` 不是组件实例，需要组件数据请通过 `binding.value` 传入。
- 指令更新依赖 `update`，但子组件更新要用 `componentUpdated`；Vue 3 的 `mounted`/`updated` 钩子名在 Vue 2 不存在。

## 项目落点

- `starters/vue2-project/src/components/AppInput.vue` 用 `$refs` + `mounted` 实现聚焦，可对比指令写法。
- `starters/vue2-project/src/views/RequestDetailView.vue` 用原生监听处理点击外部关闭下拉，可抽成 `v-click-outside`。

## 自测

1. 想在元素插入 DOM 后聚焦，用哪个钩子？为什么不是 `bind`？
2. `binding.arg` 对应模板里的哪一段？
3. 自定义指令与组件分别适合什么场景？
