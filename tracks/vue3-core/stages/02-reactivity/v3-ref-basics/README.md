# ref 是什么

对应线上知识卡：[VUE3-2.1.1 ref 是什么](https://cordis.234.wiki/cards/8c06f75e-13ad-4cf2-a2b0-a1ee549827f1)

## 目标

用 `ref` 把数字装进响应式容器，在脚本里通过 `.value` 读写，并让模板跟随更新。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-ref-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 从 `'vue'` 引入 `ref`。
2. 创建 `count = ref(0)`。
3. 实现 `increment`，通过 `count.value += 1` 修改值。

## 自检

- 页面初始显示 `count：0`，点击“加 1”后数字增长。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么数字这样的基本类型需要 `ref` 这层容器才能响应式？
- [U2] 在脚本里读写 `ref` 必须经过哪个属性？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
