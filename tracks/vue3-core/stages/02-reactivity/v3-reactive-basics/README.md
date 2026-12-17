# reactive 是什么

对应线上知识卡：[VUE3-2.2.1 reactive 是什么](https://cordis.234.wiki/cards/811e1091-bac2-49d2-9db6-ffb328ba2775)

## 目标

用 `reactive` 创建对象代理，通过属性读写触发视图更新。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-reactive-basics
```

只想换端口时加 `--port 5174`。

## 任务

1. 实现 `toggleTheme`：把 `state.theme` 在 `'light'` 和 `'dark'` 之间切换。
2. 实现 `countClick`：每次让 `state.clicks` 加 1。
3. 全程直接读写 `state.theme` 和 `state.clicks`，不要整体替换 `state`。

## 自检

- 页面初始显示 `theme：light，clicks：0`。
- 点击“切换主题”后主题在 `light` / `dark` 间切换，点击“点一下”后计数增长。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `reactive` 返回的代理和原对象共享的是不是同一份数据？
- [U2] `reactive` 是如何追踪属性读写并触发更新的？

## 你可以先看

- `src/App.vue` 的 `TODO` 注释。
- 对应知识卡的“概念”和“最小示例”部分。
