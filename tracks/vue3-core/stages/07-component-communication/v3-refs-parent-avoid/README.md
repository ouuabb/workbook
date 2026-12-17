# $refs 与 $parent 为什么不推荐

对应线上知识卡：[VUE3-7.4.4 $refs 与 $parent 为什么不推荐](https://cordis.234.wiki/cards/a590efe1-3bc4-4fd2-8450-3370c5a0f909)

## 目标

对比 defineExpose 的显式接口与直接访问组件内部状态：父组件只能调用暴露的方法，读取未暴露字段得到 undefined。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-refs-parent-avoid
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `ScrollPanel.vue` 中补上 `defineExpose({ scrollToTop })`，不要暴露 secret。
2. 在 `App.vue` 中实现 `goTop()`，调用 `panelRef.value?.scrollToTop()`。
3. 点击“滚动到顶部”，观察滚动容器回到顶部。
4. 点击“读取未暴露字段”，观察得到 undefined，思考为什么显式 expose 比 `$parent` 更可控。

## 自检

- 先滚动列表到中间，再点“滚动到顶部”，列表顶部内容回到可见区域。
- 读取未暴露字段显示 undefined。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么点击“读取未暴露字段”得到 `undefined`，而不是子组件的 `secret`？
- [U2] 为什么用 `defineExpose` 暴露明确方法，比依赖 `$parent` 或子组件任意内部字段更可控？

## 你可以先看

- `src/components/ScrollPanel.vue` 的 `TODO`。
- `src/App.vue` 中 `panelRef`、`goTop()` 与读取未暴露字段的按钮。
