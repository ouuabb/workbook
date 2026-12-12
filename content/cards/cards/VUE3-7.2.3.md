## 概念

组件事件名区分大小写，模板里的属性名却不区分。浏览器解析 HTML 时会把 `@saveDraft` 小写成 `@savedraft`，监听器就对不上脚本里的 `saveDraft` 了。

稳妥的约定是：脚本声明和 emit 用 camelCase，模板监听统一写 kebab-case。SFC 编译器会把 `@save-draft` 转成对应的 `onSaveDraft` 属性，和 emit 的查找键一致。

`v-on` 的对象写法、动态事件名、手写 render 函数不经过同一套模板转换，键名要自己保证一致。与 `click` 等原生事件重名时，还要确认监听的是组件事件还是根元素事件。

## 最小示例

```vue
<script setup>
const emit = defineEmits(['saveDraft'])
const label = '保存草稿'

function save() {
  emit('saveDraft')
}
</script>

<template>
  <button type='button' @click='save'>{{ label }}</button>
</template>
```

父级必须写 `<Editor @save-draft='onSave' />`，不能写 `@saveDraft`。

## 边界与常见错误

- 父级写 `@saveDraft`：DOM 内模板会小写成 `@savedraft`，事件收不到。
- 子级声明 `saveDraft`，emit 时写成 `save-draft`，两边名字不一致，监听落空。
- `v-on='{ saveDraft: onSave }'` 的对象键不经过模板短横线转换，容易和 emit 名错位。
- 事件名与原生 `click` 重名，父级以为在监听组件事件，实际可能触发两次或一次都不触发。
- 动态事件名 `@[name]` 的大小写在运行时才确定，拼错不会在编译期报错。
- 团队里混用驼峰监听和短横线监听，代码搜索与重构会漏掉一半调用点。

## 项目落点

- vue3 参考版 `vue3-project/src/views/EnvironmentsView.vue`：子组件声明 `update:modelValue`，模板监听必须写 `@update:model-value`；文件注释明确提醒驼峰写法收不到事件。
- vue3 参考版 `vue3-project/src/components/AppButton.vue`：事件名 `pressed` 全小写，父级 `@pressed` 没有大小写歧义，适合作为命名基线。
- vue3 练习版 `vue3-project-exercises/src/views/EnvironmentsView.vue`：阶段 7「环境变量」的对应练习，`@todo VUE3-7.2.3` 标出事件名大小写规则。
- vue2 对照 `vue2-project/src/components/AppButton.vue`：同样用全小写 `pressed` 规避问题；Vue 2 的 `.sync` 会生成 `update:foo`，模板仍应写 `@update:foo` 并保持同名。

## 自测

1. 为什么模板里推荐用 kebab-case 监听事件？
2. 子组件 emit 的名字和父级监听名必须完全一致吗？

<details>
<summary>参考答案</summary>

1. HTML 属性名不区分大小写，驼峰会被小写，短横线写法最稳定。
2. 必须能对应上；SFC 会把短横线监听转成 onXxx，但对象写法、动态名和 DOM 模板没有这层保证。

</details>
