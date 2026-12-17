# Setup Store 怎么写

对应线上知识卡：[PINIA-2.1 Setup Store 怎么写](https://cordis.234.wiki/cards/236850e1-5611-4556-a341-bc895638fa09)

## 本练习练什么

用 Setup Store 写法定义 state、getter 和 action，并观察它们如何被 Pinia 映射。

## 涉及文件

- `src/stores/counter.js`
- `src/App.vue`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia setup-store-basics
```

## TODO 位置

`src/stores/counter.js`：补全 `defineStore('counter', () => { ... })` 的返回值。

## 完成标准（可观察结果）

- 页面初始显示 `count = 0`、`double = 0`。
- 点击“加一”后 `count` 变为 1、`double` 变为 2；点“减一”回到 0。
- 点击“重置”后 `count` 与 `double` 都回到 0。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 Setup Store 里 `count` 用 `ref(0)`、`double` 用 `computed`，而不是两个普通变量？
- [U2] 为什么 setup 函数的返回对象里必须包含 `increment` 等函数，页面上的 `store.increment?.()` 才能调用？
