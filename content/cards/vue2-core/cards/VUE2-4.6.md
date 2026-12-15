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
<!-- MyInput.vue -->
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
  name: 'MyInput',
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
<MyInput v-model="form.name" />
<!-- 等价于 -->
<MyInput :value="form.name" @input="form.name = $event" />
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

## 补充：v-model 与 .sync、.native 的边界（VUE2-15.4 并入）

- 组件上 `v-model="value"` 等价于 `:value="value" @input="value = $event"`（默认 prop 为 `value`、事件为 `input`）；`model: { prop: 'checked', event: 'change' }` 可改写，此时子组件必须声明 `checked` prop 并 `$emit('change', next)`。Vue 2 中一个组件只能有一个默认 `v-model`，多个双向字段用多个 `.sync` 或显式事件。
- `v-model` 与 `.sync` 的区别：`v-model` 是“一个主值”的语法糖，带默认 prop/事件和自定义 `model` 配置；`.sync` 是“任意多个 prop 的更新事件”语法糖（`:prop.sync` → `@update:prop`），两者底层都是 prop + 事件，不要在同一 prop 上同时用两种写法。
- 组件上的 `@input.native` 监听的是根元素原生 `input` 事件，**不是** `v-model` 的 `input` 自定义事件；这两者很容易混淆：`v-model` 依赖子组件主动 `$emit('input', ...)`，加 `.native` 不会让子组件自动支持 `v-model`。
- 原生元素上的 `v-model` 修饰符：`.lazy`（change 后同步）、`.number`（转为数值，`parseFloat` 失败时返回原值）、`.trim`（去首尾空白）；这些修饰符不能直接用于组件 `v-model` 而不做处理（Vue 2 不会自动把组件 `model` 事件改成 `change`，需要子组件自己支持或改用显式绑定）。
- 子组件不要修改 `value` prop，只发事件让父组件更新；如果需要在组件内部缓存输入，用本地 data 并在 `watch` 中同步 prop，或用 computed getter/setter 代理（VUE2-4.4）。

官方链接：[Vue 2 指南：表单输入绑定](https://v2.cn.vuejs.org/v2/guide/forms.html)、[Vue 2 指南：自定义组件 v-model](https://v2.cn.vuejs.org/v2/guide/components-custom-events.html#%E5%B0%86%E8%87%AA%E5%AE%9A%E4%B9%89%E4%BA%8B%E4%BB%B6%E5%90%8D%E5%8F%98%E5%B0%8F%E5%86%99)、[Vue 2 API：model](https://v2.cn.vuejs.org/v2/api/#model)。

## 自测

1. 组件 `v-model` 在 Vue 2 中展开成哪两个绑定？
2. 如何把组件的 v-model 协议改成 `checked`/`change`？
3. 一个组件能有多个 `v-model` 吗？多字段同步用什么？
