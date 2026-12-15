---
id: VUE2-4.4
title: prop 只读与子组件回传
series: 4
project_refs:
  - starters/vue2-project/src/components/KeyValueEditor.vue
  - starters/vue2-project/src/views/EnvironmentsView.vue
coverage_level: exercised
verification: 练习版 KeyValueEditor.vue:159 的 @todo；编辑键值后由父组件更新，子组件不直接改 prop
---

# VUE2-4.4 prop 只读与子组件回传

## 概念

- prop 只读是**约定 + 开发期警告**，不是运行时冻结；对象/数组内部仍可被修改。
- 子组件要改数据，标准路径是 `$emit` 一个新值，由父组件更新自己的 data/store，再流回 prop。
- 对表单类子组件，常用 `value` prop + `input` 事件（默认 `v-model` 协议），见 VUE2-4.6。
- 需要本地临时编辑时，复制 prop 到 data（`this.local = { ...this.value }`），提交时再 emit。

## 最小示例

```vue
<!-- KeyValueFields.vue -->
<template>
  <div>
    <div v-for="(row, index) in localRows" :key="row.key">
      <input v-model="row.key" @input="emitChange" />
      <input v-model="row.value" @input="emitChange" />
      <button @click="removeRow(index)">删除</button>
    </div>
    <button @click="addRow">新增</button>
  </div>
</template>

<script>
export default {
  name: 'KeyValueFields',
  props: {
    value: { type: Array, default: () => [] }
  },
  data() {
    return { localRows: this.value.map(row => ({ ...row })) }
  },
  watch: {
    value(next) {
      this.localRows = next.map(row => ({ ...row }))
    }
  },
  methods: {
    emitChange() {
      this.$emit('input', this.localRows.map(row => ({ ...row })))
    },
    addRow() {
      this.localRows.push({ key: '', value: '' })
      this.emitChange()
    },
    removeRow(index) {
      this.localRows.splice(index, 1)
      this.emitChange()
    }
  }
}
</script>
```

## 边界与常见错误

- `this.value.push(x)` 会直接改父组件数组，页面可能更新但违反单向数据流；应构造新数组 emit。
- 复制 prop 到 data 后要 watch prop 同步，否则父组件重置时子组件不跟随。
- 在子组件里改 prop 的嵌套字段，Vue 2 不会警告（对象引用未变），但会制造隐蔽的双向绑定。
- `v-model` 在组件上默认绑定 `value`/`input`；改协议要用 `model` 选项，见 VUE2-4.6。

## 项目落点

- `starters/vue2-project-exercises/src/components/KeyValueEditor.vue:159` 的 7.1.4 练习：把编辑结果通过 `input` 事件回传，不直接改 `value`。
- `starters/vue2-project/src/views/EnvironmentsView.vue` 接收子组件 emit 的键值数组后提交 Vuex mutation。

## 自测

1. 子组件改对象 prop 的内部字段，Vue 2 会警告吗？
2. 本地复制 prop 后，父组件重置数据，子组件如何同步？
3. 为什么 `push` prop 数组是隐式双向绑定？

## 官方文档

- [Vue 2 指南：通过 Prop 向子组件传递数据](https://v2.cn.vuejs.org/v2/guide/components-props.html)
- [Vue 2 指南：自定义事件（自定义组件的 v-model）](https://v2.cn.vuejs.org/v2/guide/components-custom-events.html#%E8%87%AA%E5%AE%9A%E4%B9%89%E7%BB%84%E4%BB%B6%E7%9A%84-v-model)
