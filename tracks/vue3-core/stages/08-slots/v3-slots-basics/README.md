# 插槽是什么

对应线上知识卡：[VUE3-8.1.1 插槽是什么](https://cordis.234.wiki/cards/7f3c831f-2687-4ea5-a2de-276eb7708f5f)

## 目标

在子组件中放置默认插槽和后备文案，让父组件把内容传进子组件结构内部，同时显示父组件自己的响应式数据。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-slots-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `InfoCard.vue` 的模板中补上默认插槽：`<slot>后备文案</slot>`。
2. 父组件已经用 `<InfoCard>` 包裹一段内容，并显示自己的响应式 `message`。
3. 点击“切换是否传入内容”，观察传入内容与后备文案的切换。
4. 点击“改变 message”，观察插槽里的父组件数据同步更新。

## 自检

- 开关打开时，子组件卡片里显示父组件传入的消息。
- 开关关闭时，没有传入内容，子组件显示后备文案“后备文案”。
- 点击“改变 message”后，卡片里的消息跟着变化。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- `src/components/InfoCard.vue` 的 `TODO`。
- `src/App.vue` 中 `<InfoCard>` 标签内部的内容。
