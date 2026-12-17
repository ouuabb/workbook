# 混入 mixin 基础

对应线上知识卡：[VUE2-9.1 混入 mixin 基础](https://cordis.234.wiki/cards/ad2a9f5a-1ed9-481a-a77f-cc5d16a4ee7d)

## 目标

在 `src/mixins/toastMixin.js` 中实现 `notify()` 与 `clearToast()`，让 `src/App.vue` 通过 `mixins: [toastMixin]` 直接获得 toast 状态和方法。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-mixin-basics
```

## 任务

1. 打开 `src/mixins/toastMixin.js`，实现 `notify(message, type = 'info')`：写入 `toastMessage` 与 `toastType`，并调用 `this.$emit('toast', { message, type })`。
2. 实现 `clearToast()`：把 `toastMessage` 清空为 `''`。
3. 不要改 `src/App.vue`、入口和样式，组件已经在 `mixins` 里混入了该 mixin。

## 自检

- 初始页面“当前提示”显示“（无）”，提示类型为 `info`。
- 点击“保存并通知”后，“当前提示”变为“已保存”，提示类型变为 `success`。
- 点击“清除提示”后，“当前提示”恢复“（无）”。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `App.vue` 里并没有定义 `toastMessage`、`toastType` 和 `notify`，为什么模板和 `save()` 方法中可以直接使用？
- [U2] `toastMixin.js` 里的 `beforeDestroy()` 调用 `this.clearToast()` 说明了 mixin 生命周期钩子的什么行为？

## 你可以先看

- `src/mixins/toastMixin.js` 的 `TODO` 注释。
- `src/App.vue` 的 `mixins` 与 `save()`。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
