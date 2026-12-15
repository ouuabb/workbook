---
id: VUE2-8.3
title: 作用域插槽
series: 8
project_refs:
  - starters/vue2-project/src/views/RequestDetailView.vue
  - starters/vue2-project/src/components/KeyValueEditor.vue
coverage_level: exercised
verification: 练习版 RequestDetailView.vue:46 的 @todo；父组件通过作用域插槽拿到 row 并自定义渲染
---

# VUE2-8.3 作用域插槽

## 概念

- 子组件在 `<slot :row="row" :index="index">` 上把数据「传回」父组件，父组件用 `v-slot:default="slotProps"` 接收。
- 作用域插槽让父组件决定渲染方式，子组件只负责数据与结构。
- Vue 2.6+ 统一用 `v-slot`；旧写法 `slot-scope="props"` 仍可用但已废弃。
- 默认作用域插槽可简写 `<template v-slot="{ row, index }">`；具名作用域插槽写 `v-slot:name="props"`。

## 最小示例

```vue
<!-- KeyValueFields.vue：把 row 暴露给父组件 -->
<template>
  <div class="kv">
    <div v-for="(row, index) in value" :key="index" class="kv__row">
      <slot :row="row" :index="index">
        <input :value="row.key" @input="update(index, 'key', $event.target.value)" />
        <input :value="row.value" @input="update(index, 'value', $event.target.value)" />
      </slot>
    </div>
  </div>
</template>

<script>
export default {
  name: 'KeyValueFields',
  props: { value: { type: Array, default: () => [] } },
  methods: {
    update(index, field, next) {
      const rows = this.value.map((row, i) => (i === index ? { ...row, [field]: next } : row))
      this.$emit('input', rows)
    }
  }
}
</script>
```

```vue
<!-- 父组件：自定义行渲染 -->
<KeyValueFields :value="headers" @input="headers = $event">
  <template v-slot="{ row, index }">
    <span>{{ index + 1 }}</span>
    <input v-model="row.key" />
    <input v-model="row.value" />
  </template>
</KeyValueFields>
```

## 边界与常见错误

- 作用域插槽的 `slotProps` 是子组件传出的对象；解构时注意默认值，空行可能没有字段。
- 旧 `slot-scope` 不能与 `v-slot` 混用在同一个插槽上。
- 在作用域插槽里直接 `v-model="row.key"` 会改子组件传出的对象引用；需要不可变更新时用事件回传。
- 作用域插槽的编译作用域是父组件，`this` 指向父组件，不是子组件。

## 项目落点

- `starters/vue2-project-exercises/src/views/RequestDetailView.vue:46` 的 8.1.3 练习：用作用域插槽自定义请求头行的渲染。
- `starters/vue2-project/src/components/KeyValueEditor.vue` 暴露 `row`/`index` 给父组件覆盖默认输入框。

## 补充：作用域解构、$scopedSlots 与渲染边界（VUE2-15.5 并入）

- 作用域解构：`<template v-slot:default="{ item, index, disabled = false }">` 等价于先接收 `slotProps` 再在模板里解构，支持默认值；解构后的变量只在插槽内容作用域内有效，不要与父级同名 data 混用导致遮蔽。若插槽 prop 在子组件更新时变化，父插槽内容会随之重新渲染，但解构出来的变量不是父组件 data，不能直接赋值写回。
- 插槽 props 是子组件显式传出的对象属性，命名尽量语义化（`item`/`index`/`onAction`）；需要让插槽内容触发子组件行为时，传函数 prop（`onSelect`）或通过 `$emit` 由子组件监听父级逻辑，不要把子组件实例 `this` 直接塞进插槽。
- `$scopedSlots` 在 2.6+ 包含所有插槽函数（包括普通具名/默认插槽），因此 `this.$scopedSlots.default` 在 2.6+ 对普通默认插槽也有值，而 `this.$slots.default` 在调用作用域插槽时可能为 `undefined`；不要用 `$slots` 判断是否提供了作用域插槽，判断用 `$scopedSlots` 或模板里的 `v-if`/后备内容。2.5 及以前 `$scopedSlots` 只含作用域插槽，`$slots` 含普通插槽，升级到 2.6 时需注意行为变化。
- `$scopedSlots` 是函数集合，在 render 函数里必须调用：`this.$scopedSlots.default({ item })`；`this.$slots.default` 是 VNode 数组不是函数，两者不能混用。插槽函数和 `$slots` 都是渲染期快照，非响应式；在 computed 中依赖插槽内容不会按预期更新。
- 后备内容与作用域插槽：子组件 `<slot :item="item">默认 {{ item.name }}</slot>` 中的后备内容在子组件作用域编译，可以访问子组件自己的 `item`；有作用域插槽时后备内容通常不会被用到，除非父级未提供该插槽。Vue 2.6+ 中后备内容是否随插槽 props 变化更新取决于子组件渲染，不要在父级依赖后备内容里的值。
- 作用域插槽的性能边界：每项使用作用域插槽会为每个项创建独立的渲染函数，大列表应优先用普通 prop + 子组件模板，只有当父级确实需要自定义每项展示时才用；不要为“偷懒传值”把所有数据都通过插槽 props 下发。

官方链接：[Vue 2 指南：作用域插槽](https://v2.cn.vuejs.org/v2/guide/components-slots.html#%E4%BD%9C%E7%94%A8%E5%9F%9F%E6%8F%92%E6%A7%BD)、[Vue 2 API：vm.$scopedSlots](https://v2.cn.vuejs.org/v2/api/#vm-scopedSlots)。

## 自测

1. 作用域插槽的数据流向是什么？
2. `v-slot="{ row }"` 与 `slot-scope="props"` 的关系？
3. 在作用域插槽里直接改 `row` 有什么风险？
