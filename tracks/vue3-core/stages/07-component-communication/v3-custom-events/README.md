# 自定义事件是什么

对应线上知识卡：[VUE3-7.2.1 自定义事件是什么](https://cordis.234.wiki/cards/ae80bbf1-ef22-4cea-9068-d061ee35ffee)

## 目标

子组件用 emit 发出自定义事件，父组件监听事件并更新自己的状态，理解事件只是通知而不是自动改值。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-custom-events
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `Stepper.vue` 中用 `defineEmits(['change'])` 声明事件。
2. 实现 `increase()`：`emit('change', props.value + 1)`。
3. 父组件已经用 `:value="count" @change="count = $event"` 监听，检查点击后 count 是否更新。
4. 尝试临时移除父组件的 `@change`，观察子组件 emit 后数字是否还会变。

## 自检

- 点击子组件按钮后，父组件的 count 加 1，子组件显示同步更新。
- 去掉父组件监听后，点击按钮不再改变 count。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 如果去掉父组件的 `@change` 监听，点击子组件按钮后 count 还会变吗？为什么？
- [U2] 为什么由子组件计算新值作为载荷发出，而不是直接修改 `value`？

## 你可以先看

- `src/components/Stepper.vue` 的 `TODO`。
- `src/App.vue` 中 `@change="count = $event"`。
