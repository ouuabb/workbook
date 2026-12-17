# VUE2-6.2 ref 获取组件实例

对应线上知识卡：[VUE2-6.2 ref 获取组件实例](https://cordis.234.wiki/cards/0eac969c-f24b-49fb-bea7-065269558135)

## 目标

在子组件标签上写 `ref`，父组件拿到的就是子组件实例，可以调用子组件的方法或读取它的数据。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-ref-component-instance
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `App.vue` 的 `refreshPanel` 中调用 `this.$refs.panel.refresh()`，并记录 `lastAction`。
2. 在 `scrollPanel` 中调用 `this.$refs.panel.scrollToTop()`，并把 `lastAction` 更新为对应文字。
3. 运行后点击两个按钮，确认子组件的刷新次数增加、内容滚动回顶部。
4. 思考：父组件直接写 `this.$refs.panel.refreshCount += 1` 为什么不如调用方法？把理由写在注释里。

## 自检

- 点击“刷新结果”后子组件内的刷新次数加一。
- 点击“回到顶部”后结果区滚动条位于顶部。
- 父组件没有直接修改子组件的内部 data。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 在子组件标签上写 `ref="panel"`，父组件的 `this.$refs.panel` 拿到的是什么？能访问哪些东西？
- [U2] 为什么父组件直接写 `this.$refs.panel.refreshCount += 1` 不如调用 `refresh()` 方法？

## 你可以先看

- `src/App.vue`
- `src/ResultPanel.vue`
