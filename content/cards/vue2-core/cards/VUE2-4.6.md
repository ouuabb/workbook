---
id: VUE2-4.6
title: 组件上的 v-model
series: 4
project_refs:
  - starters/vue2-project/src/components/KeyValueEditor.vue
  - starters/vue2-project/src/components/AppInput.vue
coverage_level: exercised
verification: 练习版 KeyValueEditor.vue:190 的 @todo；父组件 v-model 双向同步键值数组
---

# VUE2-4.6 组件上的 v-model

## 概念

- 组件 `v-model="x"` 在 Vue 2 默认展开为 `:value="x"` + `@input="x = $event"`。
- 子组件必须声明 `value` prop，并在需要更新时 `$emit('input', next)`。
- 用 `model: { prop: 'checked', event: 'change' }` 可以改协议；Vue 2 不支持 `v-model:arg`（那是 Vue 3）。
- 一个组件只能有一个默认 `v-model`；多个字段用 `.sync` 或显式 prop + 事件。

## 最小示例

```vue
<!-- AppInput.vue -->
<template>
  <input
    :value="value"
    :type="type"
    :disabled="disabled"
    @input="$emit('input', $event.target.value)"
    @blur="$emit('blur', $event)"
  />
</template>

<script>
export default {
  name: 'AppInput',
  props: {
    value: { type: [String, Number], default: '' },
    type: { type: String, default: 'text' },
    disabled: { type: Boolean, default: false }
  }
}
</script>
```

```vue
<!-- 父组件 -->
<AppInput v-model="form.name" />
<!-- 等价于 -->
<AppInput :value="form.name" @input="form.name = $event" />
```

```js
// 自定义协议
export default {
  model: { prop: 'checked', event: 'change' },
  props: { checked: { type: Boolean, default: false } },
  methods: {
    toggle() {
      this.$emit('change', !this.checked)
    }
  }
}
```

## 边界与常见错误

- 子组件 emit 的值要与 `value` 类型一致；输入框 emit 的是字符串，数字字段要在父组件 `.number` 或 setter 转换。
- `v-model` 不能直接绑 prop 表达式（如 `v-model="item.name"` 可以，因为它是可写路径；`v-model="fn()"` 不行）。
- 用 `model` 改协议后，父组件仍写 `v-model`，不要同时再手写 `:checked`。
- Vue 2 的 `.sync` 是 `v-bind:foo.sync`，子组件 emit `update:foo`；别与 Vue 3 的 `v-model:foo` 混淆。

## 项目落点

- `starters/vue2-project-exercises/src/components/KeyValueEditor.vue:190` 的 7.2.2 练习：用 `value` prop + `input` 事件实现组件 `v-model`。
- `starters/vue2-project/src/components/AppInput.vue` 用默认 `value`/`input` 协议封装原生输入框。

## 自测

1. 组件 `v-model` 在 Vue 2 中展开成哪两个绑定？
2. 如何把组件的 v-model 协议改成 `checked`/`change`？
3. 一个组件能有多个 `v-model` 吗？多字段同步用什么？
