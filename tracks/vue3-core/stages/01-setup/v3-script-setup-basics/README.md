# script setup 是什么

对应线上知识卡：[VUE3-1.2.1 script setup 是什么](https://cordis.234.wiki/cards/20378c23-b3be-493e-9d99-a85b179f8d82)

## 目标

用 `<script setup>` 在顶层声明状态和方法，不写 `export default`、`setup()` 和 `return`，直接交给模板使用。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-script-setup-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 从 `'vue'` 引入 `ref`。
2. 在顶层创建 `count = ref(0)`，并实现 `increment` 让 `count.value` 加 1。
3. 不要写 `export default`，也不要写 `return`，观察模板如何直接使用顶层声明。

## 自检

- 页面初始显示 `count：0`，点击“加 1”后数字增长。
- 源码中没有 `export default`、没有 `setup()`、没有 `return`。
- 能说明为什么顶层声明的 `count` 和 `increment` 可以自动进入模板。

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
