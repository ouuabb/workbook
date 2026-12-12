## 概念

Vue 3 用只读代理包裹 props。子组件读取没有问题，一旦赋值，开发环境会打印警告，值也不会写回父组件。这条限制对应单向数据流：谁拥有状态，谁负责修改。

子组件需要改变输入时，应发出事件说明意图，由父组件更新源状态，再通过 props 流回来。这样数据来源单一，调试时能沿着事件找到修改点。这条规则在开发环境有警告，生产构建则完全静默，不能等报错才处理。

如果子组件确实要编辑一份副本，可以建局部 `ref`，再用 `watch` 监听 prop 同步；提交时 emit 新值。只读是浅层的，对象和数组内部字段仍可被修改，但会污染父级状态。

## 最小示例

```vue
<script setup>
const props = defineProps({
  count: { type: Number, default: 0 },
})
const emit = defineEmits(['increment'])
function increment() {
  emit('increment')
}
</script>

<template>
  <div>
    <span>{{ props.count }}</span>
    <button type='button' @click='increment'>加一</button>
  </div>
</template>
```

父组件监听 `@increment='count++'`，子组件始终不碰 `props.count`。

## 边界与常见错误

- 直接写 `props.count = 1`：开发环境警告，渲染不更新，生产构建下静默失败。
- 把 prop 直接绑到 `v-model`：输入时尝试写回 prop，触发同一类警告。
- 修改 `props.form.name` 不会被拦截，但父级共享对象已被改动，问题更难排查。
- 用 prop 初始化局部 `ref` 却不 watch，父级后续更新时副本会过期。
- 用可写 computed 的 setter 直接给 prop 赋值，仍然违反只读约定，应该 emit。

## 项目落点

- vue3 参考版 `vue3-project/src/components/AppInput.vue`：输入事件里执行 `emit('update:modelValue', value)`，从不写 `props.modelValue`；父级重置表单时靠 prop 流回子级。
- vue3 参考版 `vue3-project/src/components/AppButton.vue`：`variant`、`disabled` 只参与 class 和属性计算，点击时只 emit `pressed`。
- vue3 练习版 `vue3-project-exercises/src/components/AppInput.vue`：阶段 4「请求编辑与表单」的对应练习，`@impl VUE3-7.1.4` 标出只读边界。
- vue2 对照 `vue2-project/src/components/AppInput.vue`：props 同样只读，但对象本身可写，误改只打印警告；该文件用 `watch value` 同步 `localValue` 来编辑副本。

## 自测

1. 子组件想改 props 时正确做法是什么？
2. 为什么修改 prop 对象的内部字段没有被框架拦住？

<details>
<summary>参考答案</summary>

1. emit 事件把新值交给父组件，由父组件更新源状态。
2. 只读代理是浅层的，嵌套对象没有被递归包裹；框架只保证不替换引用，不阻止内部变更。

</details>
