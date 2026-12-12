## 概念

TypeScript 项目可以用类型字面量或 interface 声明 props：`defineProps<{ title: string }>()`。编译器会据此生成等价的运行时声明，编辑器同时获得补全和类型检查。

可选属性写成 `title?: string`，等价于 `required: false`。默认值要用 `withDefaults` 包一层；对象和数组仍然必须用工厂函数返回，避免共享引用。

类型声明不能写 validator，也不能和对象写法混用。复杂类型（联合、交叉、映射）在生成运行时代码时会降级，运行时校验能力弱于对象写法。

它的价值主要在编辑器和构建期：字段拼错、少传必填、类型不匹配都会立刻暴露。运行时仍要假定父级可能传入任意值，关键路径补一层判断。

## 最小示例

```vue
<script setup lang='ts'>
interface Props {
  title: string
  tone?: 'default' | 'accent'
  rows?: string[]
}

const props = withDefaults(defineProps<Props>(), {
  tone: 'default',
  rows: () => [],
})
</script>

<template>
  <section :class='`panel-${props.tone}`'>
    <h2>{{ props.title }}</h2>
  </section>
</template>
```

父级传错 `tone` 时，编辑器立即标红；构建后的运行时只能做粗略的 String 检查。

## 边界与常见错误

- 类型声明不能写 `validator`；需要运行时白名单时，改回对象写法或在调用方校验。
- 联合类型、交叉类型无法完整生成运行时 type，可能退化为 null，不能依赖它拦截错误值。
- Vue 3.3 之前不支持从外部文件导入类型；旧版本会解析失败，需要在本文件内声明。
- `withDefaults` 只作用于类型声明；对象写法应直接在 prop 配置里写 default。
- 同一组件同时写 `defineProps<Props>()` 和 `defineProps({...})` 会编译报错。
- 父级显式传 `null` 不会触发 `withDefaults` 的默认值，可选属性也可能收到 null，读取前要判空。

## 项目落点

- vue3 参考版 `vue3-project/src/components/AppInput.vue`：项目是纯 JavaScript，因此全部使用运行时对象声明，`modelValue`、`type`、`disabled` 都有显式类型。
- vue3 练习版 `vue3-project-exercises/src/components/AppInput.vue`：阶段 4「请求编辑与表单」的对应练习，`@impl VUE3-7.1.3` 注释里给出了 `defineProps<Props>()` 的 TS 对照写法。
- vue2 对照 `vue2-project/src/components/AppInput.vue`：没有编译期类型声明，只能靠 `props` 里的 `type` 和 `validator` 在开发环境提示。

## 自测

1. 类型声明能写 validator 吗？
2. 可选属性 `rows?: string[]` 的默认值应怎么写？

<details>
<summary>参考答案</summary>

1. 不能。需要 validator 时改用运行时对象写法。
2. 用 `withDefaults(defineProps<Props>(), { rows: () => [] })`，数组仍要工厂函数。

</details>
