# 验收单：v3-onmounted

- 练习：`vue3-core/stages/05-lifecycle/40-v3-onmounted`
- 知识卡：VUE3-5.1.2 onMounted
- 验收版本：1

## 必过项

- [B1] 页面加载后输入框自动获得焦点。
- [B2] 页面显示的输入框宽度为大于 0 的像素值。
- [B3] 点击“聚焦”按钮可以再次聚焦输入框，控制台没有读取 `null` 属性的报错。
- [C1] 在 `onMounted` 回调中对 `inputEl.value` 判空后调用 `focus()`，并把 `inputEl.value.offsetWidth` 写入 `width`；不改模板与 `focusInput`，不引入额外依赖。

## 理解题

- [U1] 为什么要在 `onMounted` 里访问模板 ref，而不是在 `setup` 顶层直接访问？
  - 关键点：`setup` 执行时组件尚未渲染，`inputEl.value` 还是 `null`；挂载后模板 ref 才指向真实 DOM 元素。
- [U2] 为什么读取宽度前需要判空？
  - 关键点：模板 ref 在未挂载或元素不存在时为 `null`；先判空可避免读取 `offsetWidth` 抛错。

## 不检查

- 页面布局、配色、字体、输入框样式和额外装饰。
- 本练习没有要求的防抖、自动保存或额外依赖。
