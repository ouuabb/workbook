# 事件名与 v-on 的大小写

对应线上知识卡：[VUE3-7.2.3 事件名与 v-on 的大小写](https://cordis.234.wiki/cards/9d7993c6-7bce-499b-8dd3-1abb7de07172)

## 目标

理解脚本里的 camelCase 事件名与模板里的 kebab-case 监听如何对应，以及写错大小写为什么收不到事件。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-event-name-case
```

只想换端口时加 `--port 5174`。

## 任务

TODO: 完成下面 4 个步骤，并记录两种监听写法的结果。

1. 确认 `DraftEditor.vue` 声明并 emit 的事件名是 `saveDraft`。
2. 父组件第一个实例用 `@save-draft` 监听，点击后应把状态改为“已保存”。
3. 对照实例故意写成 `@savedraft`，点击后观察它不会触发。
4. 再试试把父级监听改成 `@saveDraft`，记录 SFC 中的结果与 DOM 模板规则的区别。

## 自检

- 点击第一个“保存草稿”，状态变为“已保存”。
- 点击对照实例的“保存草稿”，错误监听没有收到事件。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么脚本里 `emit('saveDraft')` 在模板里写成 `@save-draft` 能收到，而 `@savedraft` 收不到？
- [U2] 模板里监听事件为什么推荐使用 kebab-case？

## 你可以先看

- `src/App.vue` 中两处 `<DraftEditor>` 的不同监听写法。
- `src/components/DraftEditor.vue` 中 emit 的事件名。
