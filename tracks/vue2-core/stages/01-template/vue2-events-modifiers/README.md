# 事件处理与修饰符

对应线上知识卡：[VUE2-1.6 事件处理与修饰符](https://cordis.234.wiki/cards/71ae92ed-4b94-4831-bcc0-a4a0ed12f786)

## 目标

用 `@submit.prevent`、按键修饰符、`.once`、`.stop` 处理表单与点击事件，理解修饰符的含义。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-events-modifiers
```

只想换端口时加 `--port 5174`。

## 任务

1. 给输入框加上 `@keyup.enter="submit"` 与 `@keyup.esc="reset"`。
2. 给提交按钮加上 `@click.once="trackOnce"`，然后多点几次观察“一次性记录”是否只加一次。
3. 给内层按钮加上 `.stop`（`@click.stop="inner++"`），让点内层按钮时外层计数不再增加。
4. 在 `submit()` 里把 `keyword` 追加到 `submitted` 数组。

## 自检

- 在输入框按回车，`submitted` 数组多一条当前关键词；按 Esc 后输入框清空。
- 多次点击提交按钮，`onceCount` 始终只增加 1，但表单依然会提交。
- 点击内层按钮时只有“内层”数字增加；去掉 `.stop` 时内外层同时增加。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `.prevent`、`.stop`、`.once` 三个事件修饰符分别解决什么问题？
- [U2] 为什么按钮加了 `@click.once="trackOnce"` 后，多次点击仍然会提交表单？
- [U3] 为什么内层按钮的点击会同时让 `outer` 和 `inner` 增加，加 `.stop` 后只有 `inner` 增加？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
