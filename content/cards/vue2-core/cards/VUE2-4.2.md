---
id: VUE2-4.2
title: props 的声明、类型与校验
series: 4
project_refs:
  - starters/vue2-project/src/components/AppInput.vue
  - starters/vue2-project/src/components/RequestMethodBadge.vue
coverage_level: exercised
verification: 练习版 AppInput.vue:135 的 @todo；传入错误类型时观察控制台校验警告
---

# VUE2-4.2 props 的声明、类型与校验

## 概念

- 数组写法 `props: ['value', 'disabled']` 最简单，但没有类型与默认值；生产项目用对象写法。
- 对象写法支持 `type`、`required`、`default`、`validator`；`type` 可以是 `String`、`Number`、`Boolean`、`Array`、`Object`、`Date`、`Function`、`Symbol` 或自定义构造函数。
- `default` 对对象/数组必须是工厂函数，否则多个实例共享同一引用。
- `validator(value)` 返回布尔；失败只在开发环境告警，不阻断渲染。

## 最小示例

```js
export default {
  name: 'MyInput',
  props: {
    value: { type: [String, Number], default: '' },
    label: { type: String, default: '' },
    type: {
      type: String,
      default: 'text',
      validator: value => ['text', 'password', 'number', 'search'].includes(value)
    },
    disabled: { type: Boolean, default: false },
    error: { type: String, default: '' },
    options: { type: Array, default: () => [] },
    formatter: { type: Function, default: null }
  },
  computed: {
    displayValue() {
      return this.formatter ? this.formatter(this.value) : this.value
    }
  }
}
```

## 边界与常见错误

- `type: Boolean` 的 prop 不传时会被转成 `false`（Vue 2 的布尔转换规则），需要「未传」语义时用字符串或加 `required`。
- `default: () => ({})` 与 `default: {}` 的区别是前者每次实例新建对象。
- 校验失败只是警告；不要依赖 validator 做业务校验。
- `type: Object` 不校验内部字段；需要结构约束时在 `validator` 里检查或运行时兜底。

## 项目落点

- `starters/vue2-project-exercises/src/components/AppInput.vue:135` 的 7.1.3 练习：为 `value`、`type`、`disabled`、`error` 补全类型与默认值。
- `starters/vue2-project/src/components/RequestMethodBadge.vue` 用 `type`/`method` prop 的 validator 限制 HTTP 方法枚举。

## 自测

1. 对象/数组 prop 的 `default` 为什么必须是函数？
2. `type: Boolean` 不传值时得到什么？
3. validator 失败会阻止组件渲染吗？

## 官方文档

- [Vue 2 指南：通过 Prop 向子组件传递数据](https://v2.cn.vuejs.org/v2/guide/components-props.html)
- [Vue 2 API：props](https://v2.cn.vuejs.org/v2/api/#props)
