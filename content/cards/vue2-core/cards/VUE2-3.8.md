---
id: VUE2-3.8
title: watch 的 deep 监听
series: 3
project_refs:
  - starters/vue2-project/src/views/EnvironmentsView.vue
  - starters/vue2-project/src/components/KeyValueEditor.vue
coverage_level: exercised
verification: 练习版 EnvironmentsView.vue:289 的 @todo；修改嵌套变量值后观察 deep 回调
---

# VUE2-3.8 watch 的 deep 监听

## 概念

- `deep: true` 让 watcher 递归遍历对象/数组，任一嵌套属性变化都触发回调。
- 数组的变更方法（push 等）本来就能触发；deep 主要解决对象内部字段与嵌套数组元素的变化。
- Vue 2 的 deep watcher 在依赖收集时会遍历整个对象，数据量大时有性能成本。
- 深层监听时 `newValue === oldValue`（同一个引用），需要比较具体字段或提前做快照。

## 最小示例

```js
export default {
  name: 'EnvironmentVariables',
  props: {
    environment: { type: Object, required: true }
  },
  data() {
    return { snapshot: '' }
  },
  computed: {
    variablesJson() {
      return JSON.stringify(this.environment.variables || [])
    }
  },
  watch: {
    environment: {
      handler(next) {
        // deep 时 next 与 old 是同一个对象，用序列化快照判断真实变化
        const nextJson = JSON.stringify(next.variables || [])
        if (nextJson === this.snapshot) return
        this.snapshot = nextJson
        this.$emit('variables-change', next.variables)
      },
      deep: true,
      immediate: true
    }
  }
}
```

## 边界与常见错误

- 只写 `deep: true` 而不写 `handler` 会报错；对象形式必须包含 `handler`。
- 冻结对象、非响应式新增的嵌套字段不会触发 deep 回调。
- 监听大数组时 deep 会遍历每一项；能用具体路径或 computed 序列化就用更窄的源。
- deep + immediate 在初始化时会立即执行一次，回调里不要假设 DOM 已挂载。

## 项目落点

- `starters/vue2-project-exercises/src/views/EnvironmentsView.vue:289` 的 4.1.5 练习：deep 监听环境变量表格，变化后提示未保存。
- `starters/vue2-project/src/components/KeyValueEditor.vue` 用 `v-model` 更新键值数组，父组件 deep 监听整体变化。

## 补充：deep 的生效边界与替代写法（VUE2-15.1 并入）

- `deep: true` 会递归遍历被监听对象的所有当前可枚举属性并收集依赖；`newVal` 与 `oldVal` 指向**同一个对象引用**，所以不能用 `newVal !== oldVal` 判断内部是否变化，需要比较快照或监听具体字段。回调里修改被监听对象内部属性会再次触发 watch，注意防循环。
- `deep` 只对当前对象上**已存在**的可枚举属性收集依赖；监听后才用 `this.$set` 新增的属性，首次新增可能不触发 watcher，通常需配合 `immediate` 并在回调里自行比较，或直接监听新增路径。`delete` 同理用 `this.$delete`。
- 监听数组：`deep: true` 能侦测 `push`/`splice` 等被重写方法以及元素对象内部变化，但不能侦测 `arr[0] = x`、`arr.length = 0`，要改用 `Vue.set`/`splice` 或整体替换数组。
- 性能：大列表、深层嵌套对象不要整棵 deep 监听；优先监听 `watch` 的必要路径、将对象拍平成几个关键基础字段，或用函数源返回真正需要的值（如 `() => this.list.filter(x => x.active).length`）。
- 常见写法对比：
  ```js
  watch: {
    query: { handler: 'search', deep: true }, // 对象整体深监听，oldVal === newVal
    'query.keyword': 'search',                // 只关心一个字段，开销更小
    list: { handler(v) { this.total = v.reduce((s, x) => s + x.amount, 0) }, deep: true }
  }
  ```
- 深度监听是 Vue 2 常见性能陷阱；若只是父组件传 prop 变化，watch prop 本身即可，不要 deep 整个 prop，除非确实需要内部字段变化。

官方链接：[Vue 2 API：watch](https://v2.cn.vuejs.org/v2/api/#watch)、[Vue 2 API：vm.$watch](https://v2.cn.vuejs.org/v2/api/#vm-watch)。

## 自测

1. deep 监听对象时，为什么 `newValue === oldValue`？
2. 什么情况下不需要 deep 也能监听到数组变化？
3. deep 监听的性能风险来自哪里？
