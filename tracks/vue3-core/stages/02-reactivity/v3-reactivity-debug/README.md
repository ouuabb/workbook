# 响应式丢失怎么排查

对应线上知识卡：[VUE3-2.3.4 响应式丢失怎么排查](https://cordis.234.wiki/cards/6faba041-ef36-4c6f-846f-7e22bc1e99c7)

## 目标

在一个小页面里定位并修复两类响应式丢失：解构取值和整体替换 `reactive`。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-reactivity-debug
```

只想换端口时加 `--port 5174`。

## 任务

1. 删除 `const { count } = state`，把模板里的 `count` 改成 `state.count`。
2. 修复 `toggleTheme`：直接修改 `state.theme`，不要再给 `state` 整体赋值。
3. 把 `let state` 改成 `const state`，并保持 `increment` 不变。

## 自检

- 页面初始显示 `theme：light，count：0`。
- 点击“切换主题”后主题在 `light` / `dark` 间切换，多次点击仍有效。
- 点击“加 1”后 `count` 持续增长。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 排查响应式丢失可以从哪三层入手？
- [U2] 本题两个 bug 分别为什么导致页面不更新？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
