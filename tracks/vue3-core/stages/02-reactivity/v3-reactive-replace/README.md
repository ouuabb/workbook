# reactive 整体替换为什么丢响应式

对应线上知识卡：[VUE3-2.2.5 reactive 整体替换为什么丢响应式](https://cordis.234.wiki/cards/c0d2f017-9fa4-49ca-870a-f95c6721fe8b)

## 目标

修复整体替换 `reactive` 变量导致的断链，改为直接修改代理对象上的属性。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-reactive-replace
```

只想换端口时加 `--port 5174`。

## 任务

1. 修改 `toggle()`：不要重新给 `state` 赋值，直接写 `state.theme = ...`。
2. 把 `let state` 改成 `const state`，从语法上杜绝整体替换。
3. 保持模板绑定 `state.theme` 不变。

## 自检

- 页面初始显示 `theme：light`，每次点击“切换主题”都在 `light` / `dark` 间切换。
- 点击多次后页面都持续更新。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么执行 `state = reactive({...})` 后模板不再跟着新对象更新？
- [U2] 为什么直接修改 `state.theme` 可以持续更新？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
