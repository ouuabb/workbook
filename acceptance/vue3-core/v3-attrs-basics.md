# 验收单：v3-attrs-basics

- 练习：`vue3-core/stages/07-component-communication/60-v3-attrs-basics`
- 知识卡：VUE3-7.3.3 $attrs 是什么
- 验收版本：1

## 必过项

- [B1] 默认透传实例的红框类落在最外层 `label` 上，内部 `input` 没有 placeholder 占位文案。
- [B2] 手动转发实例的红框类和 placeholder 都出现在内部 `input` 上，输入框显示占位文案。
- [C1] 在 `src/components/TextFieldForward.vue` 中用 `defineOptions({ inheritAttrs: false })` 关闭自动透传，并在内部 `input` 上绑定 `v-bind="$attrs"`；保持 `TextField.vue` 的默认继承行为，不改 `src/App.vue` 传入的 `placeholder` 与 `class`。

## 理解题

- [U1] 对于没有声明为 props 的 `class` 与 `placeholder`，Vue 默认把它们放到哪里？`$attrs` 包含哪些内容？
  - 关键点：默认透传到组件根元素（单根）；`$attrs` 包含父级传入但未声明为 props/emits 的属性，如 `class`、`style` 和其他普通属性。
- [U2] 为什么 `TextFieldForward` 关闭 `inheritAttrs` 后必须在 `input` 上手动写 `v-bind="$attrs"`？
  - 关键点：关闭后 Vue 不再自动把属性渲染到根元素；不手动绑定这些属性就无处可去，绑定到 `input` 才能让 placeholder 和 class 落到目标元素。

## 不检查

- 页面布局、配色、字体和红框的具体样式值。
- 练习没有要求的属性筛选、事件转发或多根组件处理。
