# computed 是什么

对应线上知识卡：[VUE3-3.1.1 computed 是什么](https://cordis.234.wiki/cards/bbd0cc51-3919-4263-b22d-2ba61cc3012b)

## 目标

在 `src/App.vue` 中用 `computed` 从 `method` 派生出徽章颜色和文字，体会“数据源头不变，派生值自动跟着变”。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-computed-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 用 `computed` 派生 `tone`：`method` 为 `GET` 返回 `green`，为 `POST` 返回 `orange`，其余返回 `red`。
2. 用 `computed` 派生 `label`：把 `method` 转成大写。
3. 把 `method`、`tone`、`label` 返回给模板，模板里直接读取 `tone` 和 `label`，不要加括号。
4. 完成后点击按钮切换方法，徽章文字和颜色同步变化。

## 自检

- 切到 `GET` 时徽章文字为 `GET`、颜色为绿色；切到 `POST` 时文字为 `POST`、颜色为橙色。
- 切到 `DELETE` 时文字为 `DELETE`、颜色为红色。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么模板里写 `tone` 而不是 `tone()`？
- [U2] `tone` 和 `label` 如何随 `method` 自动变化？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
