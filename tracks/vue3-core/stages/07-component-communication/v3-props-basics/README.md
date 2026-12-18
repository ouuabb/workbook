# props 是什么

对应线上知识卡：[VUE3-7.1.1 props 是什么](https://cordis.234.wiki/cards/9f4d5210-27a6-4f4f-9c74-a17179ce089e)

## 目标

在子组件里声明 props，让父组件通过属性把数据单向传给子组件，并观察父级状态变化时子组件的更新。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-props-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `GreetingCard.vue` 中用 `defineProps` 声明 `label`（String，默认 `'待实现'`）和 `itemCount`（Number，默认 `0`）。
2. 确认父组件传入的是 `label="重试"` 与 `:item-count="retryCount"`。
3. 点击父组件的“retryCount +1”，观察子组件显示的数量跟着变化。
4. 不要直接修改 `props`，只读取它。

## 自检

- 子组件显示标题“重试”和当前 retryCount。
- 点击父组件按钮后，子组件里的数量同步变化。

## 理解题

做完后在 [理解题.md](理解题.md) 中用文字回答下面的问题；验收时会检查你的回答。

## 你可以先看

- `src/components/GreetingCard.vue` 的 `TODO`。
- `src/App.vue` 中 `<GreetingCard>` 的属性写法。
