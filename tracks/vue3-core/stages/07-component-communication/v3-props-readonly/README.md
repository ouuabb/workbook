# props 是只读的

对应线上知识卡：[VUE3-7.1.4 props 是只读的](https://cordis.234.wiki/cards/2a84a2fa-927b-4fb0-b0e3-eb831e82b511)

## 目标

理解子组件不能直接修改 props，必须用事件通知父组件来完成状态更新；同时观察直接赋值的只读警告。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-props-readonly
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `CounterView.vue` 中实现 `increment()`，调用 `emit('increment')`。
2. 实现 `tryWrite()`，故意执行 `props.count = 1`，然后打开控制台观察只读警告。
3. 父组件监听 `@increment` 并执行 `count++`。
4. 点击“正常 +1”和“非法写入”两个按钮，对比结果。

## 自检

- 点击“正常 +1”后，父组件和子组件显示的数字都加 1。
- 点击“非法写入”后，控制台出现只读警告，数字不变。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么子组件做“正常 +1”时必须 emit 通知父组件，而不能自己改 `props.count`？
- [U2] 点击“非法写入 props”执行 `props.count = 1` 后，为什么页面数字没有改变？

## 你可以先看

- `src/components/CounterView.vue` 的 `TODO`。
- `src/App.vue` 中 `@increment="count++"` 的监听。
