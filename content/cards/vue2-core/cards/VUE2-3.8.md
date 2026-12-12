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

## 自测

1. deep 监听对象时，为什么 `newValue === oldValue`？
2. 什么情况下不需要 deep 也能监听到数组变化？
3. deep 监听的性能风险来自哪里？
