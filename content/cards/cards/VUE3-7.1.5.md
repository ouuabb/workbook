## 概念

`required: true` 表示父级必须传这个 prop；漏传时开发环境打印警告，但不会抛异常，渲染继续，生产构建也不校验。

`default` 提供缺省值。基本类型直接写，对象和数组必须写成工厂函数，让每个组件实例拿到独立副本。默认值只在 prop 为 undefined 时生效，显式传 null 不会触发。

Boolean 类型的 prop 有特殊规则：父级不传时按 false 处理，传了同名 attribute 则为 true。把默认值改成 true 后，不传也会变成 true，判断逻辑要相应调整。

默认值是声明的一部分，不是响应式数据。父级后传值会覆盖它，但默认值本身不会被修改；每个实例各自求值，所以工厂函数才必要。

## 最小示例

```vue
<script setup>
defineProps({
  title: { type: String, required: true },
  tone: { type: String, default: 'default' },
  rows: { type: Array, default: () => [] },
  dense: { type: Boolean, default: false },
})
</script>

<template>
  <section :class='{ dense }'>
    <h2>{{ title }}</h2>
    <p>{{ rows.length }} 行</p>
  </section>
</template>
```

父级写 `<AppPanel title='历史' :rows='items' />`，不传 `tone` 时得到 default。

## 边界与常见错误

- 把对象默认值写成 `default: []`，所有实例会共享同一个数组，一处 push 处处可见。
- 以为 `required` 会抛错：它只警告，生产环境完全不校验，关键参数仍需自己判空。
- 父级显式传 `:title='null'` 不会使用默认值，还会触发类型警告。
- Boolean prop 不传时为 false；若默认值写成 true，就无法用「不传」表达 false。
- 默认值不要依赖其他 prop，父级更新后它不会自动重算；需要派生值时用 computed。
- `required` 与 `default` 同时写没有意义：漏传时既警告又给默认值，语义互相矛盾。

## 项目落点

- vue3 参考版 `vue3-project/src/components/AppButton.vue`：`variant` 默认 `primary`，`size` 默认 `md`，`disabled` 和 `busy` 默认 false；`label` 可选，优先使用默认插槽。
- vue3 参考版 `vue3-project/src/components/KeyValueEditor.vue`：`modelValue` 是数组，默认值写成 `() => []`，避免多个编辑器共享行数据。
- vue3 练习版 `vue3-project-exercises/src/components/AppButton.vue`：阶段 8「组件通信」的对应练习，`@impl VUE3-7.1.5` 标出默认值与必填的取舍。
- vue2 对照 `vue2-project/src/components/AppPanel.vue`：`tone` 用 `default: 'default'` 加 validator，`title` 可选；Vue 2 同样要求对象和数组默认值用工厂函数。

## 自测

1. 父级传 `null` 会触发 default 吗？
2. 数组 prop 的默认值为什么要写成函数？

<details>
<summary>参考答案</summary>

1. 不会。default 只在值为 undefined 时生效。
2. 工厂函数保证每个实例拿到独立数组，避免共享引用造成串数据。

</details>
