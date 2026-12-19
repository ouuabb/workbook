# 验收单：vue2-class-style

- 练习：`vue2-core/stages/01-template/03-vue2-class-style`
- 知识卡：VUE2-1.3 class 与 style 绑定
- 验收版本：1

## 必过项

- [B1] 导航块保留静态 `class="nav"`；`isActive` 为真时 class 含 `active`，点击“切换高亮”后 class 与页面背景在蓝底/白底间切换，`classList` 文本同步一致。
- [B2] 点击“切换紧凑”与“切换深色”后，`nav--compact`、`nav--dark` 分别出现在导航块的 `class` 属性上，再点一次会移除；两者可与其他类同时存在。
- [B3] 标题文字颜色随 `isActive` 在 `themeColor`（`#2f6fed`）与默认色之间切换，`titleStyle` 的 `color` 正确反映当前状态。

- [C1] 在 `src/App.vue` 中用对象语法绑定 `:class="{ active: isActive }"` 并保留静态 `class="nav"`，用数组语法合并 `nav--compact`、`nav--dark` 条件项，`titleStyle` 返回 `{ color: this.isActive ? this.themeColor : '' }`；不改 `data` 初始值，不引入额外依赖。

## 理解题

- [U1] 元素上同时写了静态 `class="nav"` 和 `:class` 时，最终 class 是覆盖还是合并？
  - 关键点：Vue 会合并静态 class 与动态绑定的 class；最终 class 同时包含 `nav` 和动态结果（如 `active`、`nav--compact`），不会互相覆盖。
- [U2] 把对象语法写成 `{ isActive }` 而不是 `{ active: isActive }` 时，页面上会出现什么类名？
  - 关键点：对象键就是最终类名，`{ isActive }` 的键是 `isActive`，所以条件为真时加的是 `isActive` 类而不是 `active`；类名写错会导致预期样式不生效。
- [U3] `:style="{ color: isActive ? themeColor : '' }"` 中为什么要用对象返回值而不是直接写颜色常量？
  - 关键点：对象绑定允许用表达式根据响应式状态决定样式值；`isActive` 变化时对象重新求值，颜色随之切换；空字符串表示不设置该样式、回退默认色。

## 不检查

- 页面布局、字体、按钮样式及其他装饰性配色。
- 本练习没有要求的其他样式绑定语法、组件拆分或额外依赖。
