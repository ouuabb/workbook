# ref 在模板里自动解包

对应线上知识卡：[VUE3-2.1.3 ref 在模板里自动解包](https://cordis.234.wiki/cards/b0f929a8-fea1-4cf8-8fa9-e654f8c75700)

## 目标

在模板里直接使用顶层 ref，不写 `.value`，并让插值、输入框和点击事件都正常更新。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-ref-template-unwrap
```

只想换端口时加 `--port 5174`。

## 任务

1. 把模板里的 `count.value` 改成 `count`。
2. 把模板里的 `keyword.value` 改成 `keyword`。
3. 保留脚本里的 `ref(0)` 与 `ref('')` 不变。

## 自检

- 页面初始显示 `count：0`，点击“加 1”后数字增长。
- 在输入框输入文字时，页面上的关键词同步变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 模板里的自动解包发生在哪一层，脚本里是否同样自动？
- [U2] 为什么在模板里写 `count.value` 是多余甚至错误的？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
