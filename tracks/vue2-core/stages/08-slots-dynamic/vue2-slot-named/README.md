# 具名插槽

对应线上知识卡：[VUE2-8.2 具名插槽](https://cordis.234.wiki/cards/f8e0bdfd-8d20-41de-9291-29b5a4c01fad)

## 目标

在 `src/components/CardPanel.vue` 中实现 `header`、默认、`footer` 三个插槽，并用 `$slots.footer` 控制页脚容器是否渲染。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-slot-named
```

## 任务

1. 在 `CardPanel.vue` 的 `.card-panel__header` 里放具名插槽 `<slot name="header">{{ title }}</slot>`。
2. 在 `.card-panel__body` 里放默认插槽 `<slot>`，空内容用 `<slot />` 即可。
3. 给 `<footer>` 加 `v-if="$slots.footer"`，里面放 `<slot name="footer" />`，并删掉占位文案。
4. 不要改 `src/App.vue`，观察父组件用 `<template v-slot:header>`、`<template v-slot:footer>` 的写法。

## 自检

- 第一个面板的标题由父组件的 `v-slot:header` 提供，显示为 `<h2>环境变量</h2>`。
- 第一个面板正文显示“共 2 项”和变量列表，并且页脚出现“保存”按钮。
- 第二个面板没有传 `footer` 插槽：页脚容器完全不渲染，页头显示后备的 `title`“无页脚的面板”。
- 点击“保存”后页面出现已保存提示

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `v-slot` 只能写在 `<template>` 或组件标签上？
- [U2] 第二个面板没有传 `footer` 插槽，为什么整个 `<footer>` 容器都不渲染，而页头仍然能显示标题？

## 你可以先看

- `src/components/CardPanel.vue` 的 `TODO` 注释。
- `src/App.vue` 里父组件传具名插槽的写法。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
