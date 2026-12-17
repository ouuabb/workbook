# setup 里的 this 为什么是 undefined

对应线上知识卡：[VUE3-1.1.3 setup 里的 this 为什么是 undefined](https://cordis.234.wiki/cards/911d5532-9ba6-4713-ab0f-c28b4032fdca)

## 目标

亲眼确认 `setup` 里的 `this` 是 `undefined`，并改用 `setup` 的参数与 `ref` 完成状态和事件。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-setup-this-undefined
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `setup(props, { emit })` 中用 `ref(0)` 创建 `count`。
2. 实现 `add`：让 `count.value` 加 1，并通过参数 `emit('change', count.value)` 发出事件。
3. 返回 `thisType`、`count`、`add`，不要使用 `this.$emit` 或 `this.$refs`。

## 自检

- 页面显示 `typeof this` 为 `undefined`。
- 点击按钮后计数增加，控制台没有 `Cannot read properties of undefined` 报错。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `setup` 里的 `this` 是 `undefined`？
- [U2] `setup` 里拿不到 `this.$emit` 时，应该从哪里拿到 `emit`？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
- 本题的 `emits` / `emit` 只用于演示 `setup` 的第二个参数；自定义事件的声明、父组件监听和“没有监听器就没有接收者”的规则见 VUE3-7.2.1、VUE3-7.2.2。
