---
id: VUE2-4.3
title: props 的默认值与必填
series: 4
project_refs:
  - starters/vue2-project/src/components/AppPanel.vue
  - starters/vue2-project/src/components/AppButton.vue
coverage_level: exercised
verification: 练习版 AppPanel.vue:77 的 @todo；不传 title 时观察 required 警告
---

# VUE2-4.3 props 的默认值与必填

## 概念

- `required: true` 表示父组件必须传；缺失时开发环境告警，但组件仍会渲染（值为 `undefined`）。
- `default` 在未传或传 `undefined` 时生效；传 `null` 不会触发默认值。
- 默认值应表达「合理的空状态」：字符串 `''`、数组 `() => []`、对象 `() => ({})`、布尔 `false`。
- 必填 + 默认值同时写没有意义：必填就不该有默认值，Vue 也不会用默认值替代缺失告警。

## 最小示例

```js
export default {
  name: 'MyPanel',
  props: {
    title: { type: String, required: true },
    subtitle: { type: String, default: '' },
    tone: {
      type: String,
      default: 'default',
      validator: value => ['default', 'info', 'danger'].includes(value)
    },
    actions: { type: Array, default: () => [] },
    loading: { type: Boolean, default: false }
  },
  computed: {
    hasActions() {
      return this.actions.length > 0
    }
  }
}
```

## 边界与常见错误

- 传 `null` 给有默认值的 prop 会得到 `null`，不是默认值；需要兜底在 computed 里判断。
- 必填 prop 缺失不会让构建失败，只在控制台警告；关键数据仍需在父组件保证。
- 默认数组/对象写成字面量会跨实例共享，修改一个影响另一个。
- 用 `props: ['title']` 数组写法时无法声明 required/default，后续维护容易漏。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppPanel.vue:77` 的 7.1.5 练习：`title` 必填、`subtitle` 默认空串、`actions` 默认空数组。
- `starters/vue2-project/src/components/AppButton.vue` 的 `variant`/`size` 用默认值 + validator 收敛样式枚举。

## 自测

1. `required` 缺失时组件会拒绝渲染吗？
2. 传 `null` 与不传，default 的行为一样吗？
3. 为什么数组默认值必须用工厂函数？

## 官方文档

- [Vue 2 指南：通过 Prop 向子组件传递数据](https://v2.cn.vuejs.org/v2/guide/components-props.html)
