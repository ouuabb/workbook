# 验收单：v3-inherit-attrs-bind

- 练习：`vue3-core/stages/07-component-communication/62-v3-inherit-attrs-bind`
- 知识卡：VUE3-7.3.5 inheritAttrs 与 v-bind="$attrs"
- 验收版本：1

## 必过项

- [B1] 点击“转发测试按钮”后，父组件显示的点击次数加 1。
- [B2] 内部 `<button>` 上存在 `type="button"` 与 `aria-label="转发测试按钮"`，外层包裹元素上没有这些属性。
- [C1] 只在 `src/components/WrapButton.vue` 中用 `defineOptions({ name: 'WrapButton', inheritAttrs: false })` 关闭自动透传，并在内部 `button` 上绑定 `v-bind="$attrs"`；不改 `src/App.vue` 传入的 `type`、`aria-label` 与 `@click`。

## 理解题

- [U1] 关闭 `inheritAttrs` 后，如果不手动绑定 `v-bind="$attrs"`，`type`、`aria-label` 与 `click` 监听会怎样？
  - 关键点：属性不再自动落到根元素；不手动绑定则这些属性和事件监听不会出现在 DOM 上，点击也不会触发父级监听。
- [U2] 为什么把 `$attrs` 绑定到内部 `button` 后，父级的 `@click` 会在按钮上触发？
  - 关键点：`$attrs` 中包含父级传入但未声明为 props/emits 的事件监听器；`v-bind="$attrs"` 把它们绑定到 `button`，点击按钮即触发。

## 不检查

- 页面布局、配色、字体、按钮和外层容器样式。
- 练习没有要求的属性筛选、多根节点透传或额外事件。
