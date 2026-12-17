# class 与 style 绑定

对应线上知识卡：[VUE2-1.3 class 与 style 绑定](https://cordis.234.wiki/cards/835a9dd8-cddc-4380-b277-41614fea838a)

## 目标

用对象语法与数组语法绑定 `:class`，用对象绑定 `:style`，观察静态 class 与动态 class 的合并结果。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-class-style
```

只想换端口时加 `--port 5174`。

## 任务

1. 用对象语法绑定 `:class="{ active: isActive }"`，并保留静态 `class="nav"`。
2. 把 `nav--compact`（当 `isCompact` 为真）与条件类 `nav--dark` 用数组语法合并进 `:class`。
3. 用 `:style="{ color: isActive ? themeColor : '' }"` 给标题上色。
4. 完成后再试一次：把对象键写成 `{ isActive }`，观察页面上出现的类名有什么不对。

## 自检

- 点击“切换高亮”后，导航块在蓝底与白底之间切换。
- 点击“切换紧凑”与“切换深色”后，对应的 `nav--compact`、`nav--dark` 类名出现在 DOM 的 `class` 属性上。
- 标题文字颜色随高亮状态在 `themeColor` 与默认色之间变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 元素上同时写了静态 `class="nav"` 和 `:class` 时，最终 class 是覆盖还是合并？
- [U2] 把对象语法写成 `{ isActive }` 而不是 `{ active: isActive }` 时，页面上会出现什么类名？
- [U3] `:style="{ color: isActive ? themeColor : '' }"` 中为什么要用对象返回值而不是直接写颜色常量？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
