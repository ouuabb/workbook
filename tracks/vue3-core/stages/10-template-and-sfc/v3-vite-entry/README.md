# Vite 项目入口

对应线上知识卡：[VUE3-10.2.3 Vite 项目入口](https://cordis.234.wiki/cards/32f0c1c6-c362-4188-a280-8099735bb5e0)

## 目标

补全 `src/main.js`，把 `index.html → src/main.js → App.vue` 这条入口链接通，让根组件显示在 `#app` 挂载点里。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-vite-entry
```

只想换端口时加 `--port 5174`。

## 任务

1. 从 `vue` 引入 `createApp`，引入 `./App.vue` 与 `./style.css`。
2. 调用 `createApp(App)` 创建应用实例，再调用 `mount('#app')` 挂载。
3. 不修改 `index.html`、`src/App.vue` 和 `src/style.css`。
4. 保留 `index.html` 里的 `<div id="app"></div>` 与 `<script type="module" src="/src/main.js"></script>`。

## 自检

- 页面显示“Vite 项目入口”卡片，样式正常加载。
- 浏览器控制台没有挂载失败或模块加载失败的报错。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `index.html` 与 `src/main.js` 在入口链里各自负责什么？
- [U2] 为什么 `mount('#app')` 的选择器必须与 HTML 里的 `id` 一致？

## 你可以先看

- `src/main.js` 的 `TODO` 注释和 `index.html`。
- 对应知识卡的“最小示例”和“边界与常见错误”部分。
