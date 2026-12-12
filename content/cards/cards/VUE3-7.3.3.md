## 概念

`$attrs` 收集父级传下来、但没有被声明成 prop 的属性：`class`、`style`、`id`、`data-*`、`aria-*`，以及没有在 emits 中声明的事件监听器。

默认情况下，组件只有一个根元素时，这些属性会自动落到根元素上，这叫属性透传。声明了 `inheritAttrs: false` 后自动透传关闭，需要自己决定绑到哪个元素。

在 `<script setup>` 里用 `useAttrs()` 拿到同一个对象。它适合包装原生控件：把 `$attrs` 绑到内部 `input`，外层的 `placeholder`、`autocomplete` 才能生效，而不是落在包裹的 div 上。

透传让包装组件不必把每个原生属性都声明一遍，属性集合可以随父级变化。代价是组件对外契约变宽，排查时要同时看 props 和 attrs 两套入口。

## 最小示例

```vue
<script setup>
defineOptions({ inheritAttrs: false })
defineProps({ label: { type: String, required: true } })
</script>

<template>
  <label class='field'>
    <span>{{ label }}</span>
    <input v-bind='$attrs' />
  </label>
</template>
```

父级写 `<TextField label='邮箱' placeholder='you@example.com' />`，placeholder 会落到 input 上。

## 边界与常见错误

- 忘记关闭 `inheritAttrs`，又在模板里手动 `v-bind='$attrs'`，属性会被绑定两次。
- 把 `$attrs` 当成 props 用：已声明的 prop 不会出现在里面，取值永远是 undefined。
- 组件有多个根节点时自动透传失效，开发环境警告，必须显式指定绑定位置。
- `class` 和 `style` 会与组件自身的合并，而不是覆盖，选择器优先级容易判断错。
- 事件监听器也在 `$attrs` 里，手动绑定到内部元素后，父级的 `@focus` 才会作用到真正的输入框。
- 在脚本里直接写 `$attrs` 会报未定义，必须用 `useAttrs()`；解构它还会丢掉后续更新。

## 项目落点

- vue3 参考版 `vue3-project/src/components/AppButton.vue`：`defineOptions({ inheritAttrs: false })` 关闭自动透传，模板里把 `v-bind='$attrs'` 绑到原生 button，保证 `type`、`aria-*` 落到正确元素。
- vue3 参考版 `vue3-project/src/components/EmptyState.vue`：只有根 div，未关闭 inheritAttrs，父级传的 class 会自动合并到根元素，是默认透传的对照。
- vue3 练习版 `vue3-project-exercises/src/components/EmptyState.vue`：阶段 4 的文件只用 `@card VUE3-7.3.4` 标了相邻主题，7.3.3 本身没有独立标记；模板靠默认透传把 class 落到根元素，可对照观察 `$attrs` 的落点。
- vue2 对照 `vue2-project/src/components/AppButton.vue`：同样 `inheritAttrs: false` 加 `v-bind='$attrs'`，但事件监听器在 `$listeners` 里，需要额外 `v-on='$listeners'`。

## 自测

1. `$attrs` 里包含已经声明为 prop 的属性吗？
2. 关闭 inheritAttrs 后，属性还会自动落到根元素吗？

<details>
<summary>参考答案</summary>

1. 不包含。被 props 声明消费的属性会从 `$attrs` 中剔除。
2. 不会。需要自己用 `v-bind='$attrs'` 绑定到目标元素。

</details>
