# Pinia 共享状态

对应线上知识卡：[PINIA-1.1 Pinia 是什么](https://cordis.234.wiki/cards/71e69de7-db45-46dd-86f6-623268117d50)

## 本练习练什么

用 Setup Store 定义 `count`、`double` 和 `increment`，并让两个兄弟组件读取同一份 store 状态。

## 涉及文件

- `src/stores/counter.js（TODO）`
- `src/components/CounterPanel.vue`
- `src/components/SummaryPanel.vue`
- `src/App.vue`
- `src/main.js`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia pinia-shared-state
```

## TODO 位置

`src/stores/counter.js` 里的 Setup Store 目前返回空对象。补齐 `count`、`double` 和 `increment`，并返回它们。

## 完成标准（可观察结果）

- 页面出现两个面板，都显示同一份 `count` 和 `double`。
- 在“面板 A”点击“加一”，两个面板里的 `count` 同时加一，`double` 同时变为它的两倍。
- 两个面板分别调用 `useCounterStore()`，看到的不是各自的局部状态。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。
