---
id: VUE2-3.5
title: computed 的依赖边界与副作用
series: 3
project_refs:
  - starters/vue2-project/src/store/modules/environments.js
  - starters/vue2-project/src/views/RequestDetailView.vue
coverage_level: exercised
verification: 练习版 src/store/modules/environments.js:61 的 @todo；修改 URL 后观察解析结果更新
---

# VUE2-3.5 computed 的依赖边界与副作用

## 概念

- computed 的依赖是 getter 执行时**实际读取**的响应式属性；条件分支里没读到的属性不会成为依赖。
- 依赖可以是 props、data、computed、`this.$route`、`this.$store.state/getters`；这些对象由 Vue/Vuex/Vue Router 2 做了响应式处理。
- 非响应式来源（`window`、`localStorage`、普通模块变量、`$refs`）不会触发重算。
- computed 应当纯：同样的依赖得到同样的结果；副作用放 `watch`、生命周期或 methods。

## 最小示例

```js
export default {
  name: 'UrlPreview',
  props: {
    rawUrl: { type: String, default: '' },
    environment: { type: Object, default: () => ({ variables: {} }) }
  },
  computed: {
    parsedUrl() {
      // 只读取 rawUrl 与 environment.variables
      const variables = this.environment.variables || {}
      return this.rawUrl.replace(/\{\{(\w+)\}\}/g, (match, name) => {
        return Object.prototype.hasOwnProperty.call(variables, name) ? variables[name] : match
      })
    },
    hasUnresolvedVariable() {
      return /\{\{\w+\}\}/.test(this.parsedUrl)
    },
    environmentLabel() {
      // 条件分支：environment.name 为空时不会读取它
      return this.environment.name || '未选择环境'
    }
  },
  watch: {
    parsedUrl(value) {
      // 副作用放 watch：记录最近一次预览
      this.$emit('preview-change', value)
    }
  }
}
```

## 边界与常见错误

- 在 computed 里发请求/提交 mutation 会造成重复执行与难以追踪的更新链。
- 条件分支导致依赖「有时收集、有时不收集」，容易产生「改了值但不重算」的错觉；需要稳定依赖时先读取再判断。
- 读取 `this.$refs.input.value` 不会让 computed 在输入时刷新，应绑定 `v-model`。
- Vue 2 中 `$attrs`/`$listeners` 从 2.4 起是响应式的，但 `$scopedSlots` 的响应性要按 2.6 的用法理解。

## 项目落点

- `starters/vue2-project-exercises/src/store/modules/environments.js:61` 的 3.1.5 练习：用 getter 计算当前环境变量，组件里再用 computed 消费。
- `starters/vue2-project/src/views/RequestDetailView.vue` 用 computed 解析 URL 中的 `{{variable}}` 并在预览区展示。

## 自测

1. 条件分支里没读到的属性会成为依赖吗？会带来什么问题？
2. 为什么 computed 里读 `localStorage` 不会自动更新？
3. computed 与 watch 在「副作用」上的分工是什么？

## 官方文档

- [Vue 2 指南：计算属性](https://v2.cn.vuejs.org/v2/guide/computed.html)
- [Vue 2 API：computed](https://v2.cn.vuejs.org/v2/api/#computed)
