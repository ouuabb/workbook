# state、getters、actions 与 storeToRefs

对应线上知识卡：[PINIA-4.1 state、getters、actions 与 storeToRefs](https://cordis.234.wiki/cards/958ded5b-de06-4202-b9d5-8a0b43b01ac5)

## 本练习练什么

在 `<script setup>` 中用 `storeToRefs` 取出 state 与 getter，同时直接从 store 调用 action。

## 涉及文件

- `src/App.vue`
- `src/stores/counter.js`

## 怎么运行

在仓库根目录执行：

```bash
npm install --prefix tracks/pinia
npm run ex -- pinia state-getters-actions-refs
```

## TODO 位置

`src/App.vue`：把直接解构改写成 `storeToRefs(store)`，保留 `increment` 从 store 调用。

## 完成标准（可观察结果）

- 页面初始显示 `count = 0`、`double = 0`。
- 点击“加一”后页面上的 `count` 变为 1、`double` 变为 2，而不是停在 0。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么写成 `const { count, double } = store` 后，点击按钮页面仍显示 0？
- [U2] 为什么 count 与 double 要用 `storeToRefs`，而 increment 直接从 store 调用？
