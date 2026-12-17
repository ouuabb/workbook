# setup 的返回值如何暴露给模板

对应线上知识卡：[VUE3-1.1.4 setup 的返回值如何暴露给模板](https://cordis.234.wiki/cards/1599b47f-432c-4490-a323-0981418d37a1)

## 目标

让 `setup()` 返回模板需要的数据和方法，并观察顶层 ref 在模板里自动解包。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-setup-return-template
```

只想换端口时加 `--port 5174`。

## 任务

1. 用 `ref(0)` 创建 `count`，用 `computed(() => count.value * 2)` 创建 `double`。
2. 实现 `increment`，每次让 `count.value` 加 1。
3. 把 `count`、`double`、`increment` 一起返回给模板，删掉占位返回。

## 自检

- 页面初始显示 `count：0`、`double：0`。
- 点击“加 1”后 `count` 和 `double` 同时更新，模板里没有写 `.value`。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么模板里可以直接写 `count` 和 `double`，而 `setup()` 的脚本里访问它们要写 `.value`？
- [U2] 如果 `setup()` 返回时漏掉 `double`，模板会出现什么现象？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
