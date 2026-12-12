## 概念

props 是父组件传给子组件的只读输入。子组件用 `defineProps` 声明接收哪些字段，父组件在模板上用 attribute 传入；声明之后，props 成为组件的公开契约，比匿名透传属性更容易维护。

数据流是单向的：父级的响应式状态变化会流向子级，子级不能反向改写。子级若需要改变输入，应发出事件，由父级决定是否更新源状态。

props 适合传配置、数据和回调；它不负责跨越多层，也不应该被当作全局状态。层级一深，就应改用 provide/inject 或状态库。

props 与 `$attrs` 的边界要分清：声明过的字段进 props，可以获得类型、默认值和校验；没声明的属性留在 `$attrs`，只适合透传给原生元素。两者都不要在子组件里直接改写。

## 最小示例

```vue
<script setup>
defineProps({
  label: { type: String, required: true },
  count: { type: Number, default: 0 },
})
</script>

<template>
  <button type='button'>
    {{ label }}（{{ count }}）
  </button>
</template>
```

父组件写 `<Child label='重试' :count='retryCount' />`，子组件只读使用。

## 边界与常见错误

- 子组件直接写 `props.count++`：开发环境警告，值不会同步回父级，下一次父级渲染还会被覆盖。
- 多单词 prop 在脚本里是 camelCase，在模板上传入要写 kebab-case，如 `:item-count='3'`。
- 忘记声明就使用：该 attribute 会落进 `$attrs`，模板里读 `count` 会得到 undefined。
- props 的只读是浅层的：修改对象或数组内部字段仍会污染父级状态，必要时应拷贝。
- 把 props 解构到局部变量后修改：改的只是副本，父级不会更新，还容易误以为已经生效。

## 项目落点

- vue3 参考版 `vue3-project/src/components/AppButton.vue`：`defineProps` 声明 `variant`、`size`、`disabled`，模板用这些值拼 class；`views/RequestDetailView.vue` 以 `:loading='isSending'` 传入状态。
- vue3 练习版 `vue3-project-exercises/src/components/AppButton.vue`：阶段 8「组件通信」的对应练习，文件内用 `@impl VUE3-7.1.1` 标出 props 契约，可对照补全自己的按钮组件。
- vue2 对照 `vue2-project/src/components/AppPanel.vue`：用 `props` 选项声明 `title`、`desc`、`tone`，模板里同样直接写 `title`，单向数据流不变。

## 自测

1. 子组件为什么不能直接修改 props？
2. 父组件传入 `:item-count='3'` 时，子组件应声明哪个名字？

<details>
<summary>参考答案</summary>

1. props 属于父组件，直接改会破坏单向数据流；子组件应 emit 事件让父级更新。
2. 声明 `itemCount`；模板里的 kebab-case 会自动对应脚本里的 camelCase。

</details>
