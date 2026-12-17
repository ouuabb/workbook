# defineExpose 与组件封装边界

对应线上知识卡：[VUE3-6.1.4 defineExpose 与组件封装边界](https://cordis.234.wiki/cards/fa0f1647-de51-4871-a41b-4b79753c4986)

## 目标

用 defineExpose 只暴露 focus 和 clear 两个行为，不暴露内部 text 状态，体会组件封装边界。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-define-expose-boundary
```

只想换端口时加 `--port 5174`。

## 任务

1. 在子组件 `ExposePanel.vue` 中只暴露 `focus` 和 `clear`，不要暴露 `text`。
2. 父组件分别调用 `focusPanel()`、`clearPanel()`。
3. 点击“读取内部状态”，观察尝试访问 `panelRef.value?.text` 得到的结果。
4. 思考：为什么不把内部状态直接交给父组件修改？

## 自检

- 点击“聚焦”后子组件输入框获得焦点。
- 点击“清空”后子组件输入框内容变为空。
- 读取内部状态得到 `undefined`，页面的读取结果显示 `undefined`（说明 `text` 没有被暴露）。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么只暴露 `focus` 和 `clear`、不暴露 `text`，能体现组件封装边界？
- [U2] 为什么读取 `panelRef.value?.text` 得到的是 `undefined`？

## 你可以先看

- `src/components/ExposePanel.vue` 的 `TODO`。
- `src/App.vue` 中三个按钮分别调用的方法。
