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
<!-- KeyValueEditor.vue：把 row 暴露给父组件 -->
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
  name: 'KeyValueEditor',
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
<KeyValueEditor :value="headers" @input="headers = $event">
  <template v-slot="{ row, index }">
    <span>{{ index + 1 }}</span>
    <input v-model="row.key" />
    <input v-model="row.value" />
  </template>
</KeyValueEditor>
```

## 边界与常见错误

- 作用域插槽的 `slotProps` 是子组件传出的对象；解构时注意默认值，空行可能没有字段。
- 旧 `slot-scope` 不能与 `v-slot` 混用在同一个插槽上。
- 在作用域插槽里直接 `v-model="row.key"` 会改子组件传出的对象引用；需要不可变更新时用事件回传。
- 作用域插槽的编译作用域是父组件，`this` 指向父组件，不是子组件。

## 项目落点

- `starters/vue2-project-exercises/src/views/RequestDetailView.vue:46` 的 8.1.3 练习：用作用域插槽自定义请求头行的渲染。
- `starters/vue2-project/src/components/KeyValueEditor.vue` 暴露 `row`/`index` 给父组件覆盖默认输入框。

## 自测

1. 作用域插槽的数据流向是什么？
2. `v-slot="{ row }"` 与 `slot-scope="props"` 的关系？
3. 在作用域插槽里直接改 `row` 有什么风险？
