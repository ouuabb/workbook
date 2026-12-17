# setup 函数

对应线上知识卡：[VUE3-1.1.1 setup 是什么](https://cordis.234.wiki/cards/3dd48e13-afdc-4c15-a1ca-7786002a6eec)

## 目标

在 `src/App.vue` 中完成 `setup()`：准备响应式状态，提供修改方法，并把模板需要的成员返回出去。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core setup-function
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `setup()` 中创建响应式的 `count`，初始值为 `0`。
2. 实现 `increment`，每次调用让 `count` 加 `1`。
3. 把 `count`、`increment` 返回给模板。
4. 完成后页面显示 `0`，点击按钮后数字增长；不需要改模板、入口和样式。

## 自检

- 不点按钮时，页面显示的 `count` 是 `0`。
- 点击“加 1”后，数字立即变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么模板里可以直接写 `count`，而在 `setup()` 的 JavaScript 代码里必须写 `count.value`？
- [U2] 为什么把 `count` 从 `ref(0)` 换成普通 `let count = 0` 后，点击按钮页面不再更新？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
