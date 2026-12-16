# 插槽基础与后备内容

对应线上知识卡：[VUE2-8.1 插槽基础与后备内容](https://cordis.234.wiki/cards/89157e63-9644-4921-9a7c-a99a54e1a324)

## 目标

在 `src/components/InfoPanel.vue` 中补全默认 `<slot>` 与后备内容，让父组件传入的内容替换插槽，没传时显示空态文案。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-slot-default-fallback
```

## 任务

1. 打开 `src/components/InfoPanel.vue`，在面板正文区域放一个默认 `<slot>`。
2. 给 `<slot>` 内部放后备内容 `<p class="info-panel__empty">暂无内容</p>`。
3. 删除占位的“插槽待实现”文案，不要改 `src/App.vue`、入口和样式。

## 自检

- 第一个面板（标题“请求详情”）显示父组件传入的“请求地址：https://api.example.com/users/42”。
- 第二个面板（标题“空状态面板”）没有传内容，显示后备内容“暂无内容”。
- 第一个面板不会显示“暂无内容”，说明父组件传入内容会替换掉后备内容。
- 能解释为什么父组件里的 `request.url` 能写在插槽内容中，而插槽内容访问不到子组件内部数据。

## 你可以先看

- `src/components/InfoPanel.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
