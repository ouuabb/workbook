# 验收单：v3-nav-v-model-attrs

- 练习：`vue3-nav/stages/07-component-communication/13-v3-nav-v-model-attrs`
- 知识卡：VUE3-7.3 v-model 与 $attrs：双向绑定和属性透传
- 验收版本：1

## 必过项

- [B1] 在 TitleInput 输入 `设置` 后父组件显示相同文本。
- [B2] 点击父组件的“设为默认”按钮后 TitleInput 输入框变为 `默认标题`。
- [B3] Field 的内部 input 带 placeholder `备注`。
- [C1] TitleInput 用 `defineModel("title")` 实现 `v-model:title`；Field 使用 `defineOptions({ inheritAttrs: false })` 与 `v-bind="$attrs"`。

## 理解题

- [U1] 组件上的 `v-model:title` 展开了哪两个绑定？
  - 关键点：展开为 `:title="title"` 与 `@update:title="title = $event"`，子组件通过 defineModel("title") 读写这个值。
- [U2] `inheritAttrs: false` 之后 `$attrs` 里的属性去了哪里？
  - 关键点：属性仍在 `$attrs` 中，通过 `v-bind="$attrs"` 手动绑到内部元素。

## 不检查

- 页面布局、配色细节、字体和额外装饰。
- 本练习没有要求的路由、组件拆分或额外依赖。
