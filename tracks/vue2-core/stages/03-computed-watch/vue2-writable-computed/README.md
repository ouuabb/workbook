# 可写 computed（getter/setter）

对应线上知识卡：[VUE2-3.4 可写 computed（getter/setter）](https://cordis.234.wiki/cards/e718555e-76e2-4d93-8714-d7d6c9cefa2e)

## 目标

给 `v-model` 绑定可写 computed，在 `set` 里把新值写回后备数据（模拟提交 mutation），避免递归自赋值。

## 涉及文件

- `src/App.vue`
- `src/main.js`
- `index.html`

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-writable-computed
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现可写 computed `theme`：`get` 返回 `this.storeTheme`，`set(value)` 把 `this.storeTheme` 设为 `value`。
2. 实现可写 computed `timeout`：`get` 返回 `this.storeTimeout`，`set(value)` 把 `this.storeTimeout` 设为 `Number(value) || 0`。
3. 不要再写 `this.theme = value` 这类自赋值；观察页面下方 store 值随表单同步变化。

## 自检

- 切换主题下拉框后，`storeTheme` 在 light / dark 之间变化。
- 在超时输入框里输入 `5000` 后，`storeTimeout` 变成数字 `5000`（类型显示 `number`）。
- 清空超时输入框时 `storeTimeout` 变成 `0`，而不是保留旧值或报错。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `theme` 的 `set` 里不能写 `this.theme = value`，而必须写 `this.storeTheme = value`？
- [U2] 可写计算属性的 `get` 和 `set` 分别在什么时候被调用？
- [U3] `timeout` 的 setter 为什么写成 `this.storeTimeout = Number(value) || 0`？

## 你可以先看

- `src/App.vue` 中的 `TODO` 注释。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
