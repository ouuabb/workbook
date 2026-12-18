# Options Store 怎么写

对应线上知识卡：[PINIA-3.1 Options Store 怎么写](https://cordis.234.wiki/cards/d343c051-4ff1-444a-aff1-add5d60a8036)

## 本练习练什么

用 Options Store 的 `state`、`getters`、`actions` 三个区块完成一个计数器。

## 涉及文件

- `src/stores/options-counter.js`
- `src/App.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia options-store-basics
```

## TODO 位置

`src/stores/options-counter.js`：在 `state`、`getters`、`actions` 中补全计数逻辑。

## 完成标准（可观察结果）

- 页面初始显示 `count = 0`、`double = 0`。
- 点击“加一”后 `count` 加 1，点击“加五”后 `count` 加 5，`double` 始终是 `count` 的两倍。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。
