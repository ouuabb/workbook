## 概念

`<script setup>` 没有 `export default` 对象，组件名不能再写成 `name` 选项。编译器默认用文件名推断：`AppButton.vue` 推断为 `AppButton`，`index.vue` 则取目录名或退化成 `Index`。这个名字会出现在 DevTools 组件树、递归自引用、`<KeepAlive>` 的 `include`/`exclude` 以及警告信息里。

Vue 3.3 起提供 `defineOptions` 宏，用来在 `<script setup>` 中声明组件选项，最常用的就是 `name` 和 `inheritAttrs`。它是编译期宏：不需要 import，不会出现在运行时代码里，也不能在普通函数中调用；一个组件写一次即可。

组件名不等于路由名，也不等于模板里的标签名。模板中的 `<AppButton>` 由 `import` 的变量决定；`name` 只影响调试、递归和缓存匹配。把 `name` 当成全局注册名，是另一类常见误解。

## 最小示例

```vue
<script setup>
defineOptions({
  name: 'TreeNode',
  inheritAttrs: false,
})

defineProps({
  label: { type: String, required: true },
  depth: { type: Number, default: 0 },
})
</script>

<template>
  <div class="node" v-bind="$attrs">
    {{ label }}
    <TreeNode
      v-if="depth > 0"
      :label="`${label} / child`"
      :depth="depth - 1"
    />
  </div>
</template>
```

`name: 'TreeNode'` 让模板里的 `<TreeNode>` 能递归引用自己；`inheritAttrs: false` 关闭自动继承后，必须用 `v-bind="$attrs"` 手动把父级属性落到根 `div` 上。

## 边界与常见错误

- 文件名是 `index.vue`，却在 `<KeepAlive include="UserCard">` 里按业务名匹配：推断名不是 `UserCard`，组件不会被缓存，切页后表单状态丢失，控制台没有任何报错。
- 在 Vue 3.3 之前的项目里写 `defineOptions`：运行时抛 `ReferenceError: defineOptions is not defined`；要么升级 Vue，要么加一个普通 `<script>` 块写 `export default { name: '...' }`。
- `defineOptions({ inheritAttrs: false })` 后忘记 `v-bind="$attrs"`：父级传的 `title`、`aria-label`、`class` 全部消失，DOM 上找不到这些属性，也不会有警告。
- 以为 `name` 会改变模板标签：把 `<UserCard>` 写成 `<ProfileCard>` 并不会因为组件 `name` 是 `ProfileCard` 就解析成功，仍然报 `Failed to resolve component: ProfileCard`。
- 同名组件在 `include` 里写 kebab-case（`user-card`）而 `name` 是 PascalCase（`UserCard`）：匹配按名称字符串进行，大小写不一致时缓存不生效，且没有提示。

## 项目落点

- vue3 参考版 `vue-learning-lab/starters/vue3-project/src/components/AppButton.vue`：`defineOptions({ name: 'AppButton', inheritAttrs: false })`（L50）显式命名并关闭属性自动继承，模板根节点用 `v-bind="$attrs"` 把 `title`、`aria-*` 等透传到 `<button>`。
- vue3 练习版 `vue-learning-lab/starters/vue3-project-exercises/src/components/AppButton.vue`：第 8 阶段以 `@card` VUE3-1.2.3 出现，仅注释引用；落点注释指出 `script setup` 默认按文件名推断名称、`defineOptions` 是编译期宏，并说明关闭 `inheritAttrs` 后必须手动绑定 `$attrs`。
- vue2 对照 `vue-learning-lab/starters/vue2-project/src/components/AppButton.vue`：Vue 2 在 `export default` 里写 `name: 'AppButton'`，用 `inheritAttrs: false` 加 `v-bind="$attrs"` 达到同样效果；没有 `defineOptions` 宏。

## 自测

1. `<script setup>` 没有写 `name` 时，组件名从哪里来？
2. `defineOptions` 需要 import 吗？它会影响运行时吗？
3. `<KeepAlive include>` 不生效，可能和组件名有什么关系？

<details>
<summary>参考答案</summary>

1. 由编译器根据文件名推断；`index.vue` 会取目录名或退化成 `Index`。
2. 不需要 import；它是编译期宏，编译后消失，不进入运行时。
3. `include` 按组件 `name` 字符串匹配；文件名推断名或 `defineOptions` 里的名字与 `include` 不一致时，缓存不会生效。

</details>