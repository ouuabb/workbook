# Options Store 的 this、state 重置与 action 互调

对应线上知识卡：[PINIA-3.2 Options Store 的 this、state 重置与 action 互调](https://cordis.234.wiki/cards/bc91d377-b002-49fe-8f23-cc530ff2bb7b)

## 本练习练什么

在 Options Store 中正确使用 `this`：getter 访问 getter、action 调用 action，并用内置 `$reset()` 重置 state。

## 涉及文件

- `src/stores/options-this.js`
- `src/App.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia options-store-this-reset
```

## TODO 位置

`src/stores/options-this.js`：补全 `state`、`double`、`quadruple`、`add`、`increment`、`addTwice`。

## 完成标准（可观察结果）

- 页面初始显示 `count = 0`、`double = 0`、`quadruple = 0`。
- 点击“+1”后 `count = 1`、`double = 2`、`quadruple = 4`。
- 点击“连续两次 +1”后 `count` 增加 2；点击“$reset 重置”后三个值都回到 0。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] Options Store 的 getter/action 里，`this.double` 和 `this.add(1)` 为什么能访问同一 store 的成员？
- [U2] 为什么 `$reset()` 能把 state 恢复到初始值，而 Setup Store 里通常没有它？
