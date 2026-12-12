## 概念

`defineProps` 的对象写法是运行时声明：传入一个普通对象，键是 prop 名，值是构造器或配置对象。它不需要 import，是 `<script setup>` 的编译器宏。

配置对象支持 `type`、`required`、`default`、`validator` 四个字段。类型检查和校验器只在开发构建执行，生产构建会把它们移除，因此不能用它做安全校验。

返回值是只读的 props 代理。模板里可以直接写 `title`，脚本里写 `props.title`。这种写法在纯 JavaScript 项目中可直接使用，也能为运行时校验保留完整信息。

## 最小示例

```vue
<script setup>
const props = defineProps({
  title: { type: String, required: true },
  tone: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'accent'].includes(value),
  },
  rows: { type: Array, default: () => [] },
})
</script>

<template>
  <section :class='`panel-${props.tone}`'>
    <h2>{{ props.title }}</h2>
    <p>{{ props.rows.length }} 行</p>
  </section>
</template>
```

父级传 `tone='danger'` 时，开发环境会打印校验失败警告，但组件仍会渲染。

## 边界与常见错误

- `type` 写成字符串 `'String'` 不会按构造器校验，应传 `String`、`Number`、`Array` 等构造器。
- 对象或数组的 `default` 写成字面量会让多个实例共享同一引用，必须写成工厂函数 `() => []`。
- `required` 只产生开发警告，不阻断渲染；生产环境完全不校验，关键参数仍需自己兜底。
- `validator` 返回 false 也只是警告，事件和渲染继续执行，不能拿它拦截非法数据。
- 在 `<script setup>` 里又写 `props: {}` 选项会冲突；一个组件只能用一种声明方式。
- 运行时校验只做浅层检查：`Object` 不会验证内部字段，复杂结构仍需 validator 或调用方保证。

## 项目落点

- vue3 参考版 `vue3-project/src/components/AppInput.vue`：`modelValue` 用 `type: [String, Number]` 兼容数字，`type` prop 用 validator 限制 HTML 输入类型白名单。
- vue3 参考版 `vue3-project/src/components/AppPanel.vue`：`tone` 用 `default: 'default'` 加 validator，拼错主题名时能在控制台看到提示。
- vue3 练习版 `vue3-project-exercises/src/components/AppInput.vue`：阶段 4「请求编辑与表单」的对应练习，文件头以 `@impl VUE3-7.1.2` 标注运行时声明。
- vue2 对照 `vue2-project/src/components/AppInput.vue`：`props` 对象本身就是运行时声明，`type`、`default`、`validator` 字段名与 Vue 3 一致。

## 自测

1. 为什么对象或数组的默认值要写成函数？
2. `required: true` 在父级漏传时会抛异常吗？

<details>
<summary>参考答案</summary>

1. 工厂函数让每个组件实例拿到独立对象，避免共享引用互相污染。
2. 不会。它只在开发环境打印警告，渲染继续，生产环境不校验。

</details>
