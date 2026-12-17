# setup 的执行时机

对应线上知识卡：[VUE3-1.1.2 setup 的执行时机](https://cordis.234.wiki/cards/0b83309e-823b-4037-9ea3-c5088ae81921)

## 目标

观察并记录 `setup`、`beforeCreate`、`mounted` 的真实执行顺序，理解 `setup` 执行时还没有组件实例和 DOM。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-setup-timing
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `setup()` 顶层把 `'setup'` 追加到 `order`。
2. 用 `onMounted` 注册回调，在回调里把 `'mounted'` 追加到 `order`。
3. 保留 `beforeCreate` 里的记录逻辑，运行后观察三者的顺序。

## 自检

- 页面显示的顺序是 `setup → beforeCreate → mounted`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `setup` 里不能直接操作 DOM，而要把相关操作放进 `onMounted`？
- [U2] `setup` 与 `beforeCreate` 谁先执行？`beforeCreate` 里的 `this.order` 为什么能取到 `setup` 返回的成员？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
