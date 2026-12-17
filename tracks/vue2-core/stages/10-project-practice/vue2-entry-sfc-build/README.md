# Vue 2 项目入口与 SFC 构建

对应线上知识卡：[VUE2-10.1 Vue 2 项目入口与 SFC 构建](https://cordis.234.wiki/cards/93078807-4bb4-4758-a6dd-87043095e65e)

## 目标

补全 `src/main.js`，用 Vue 2 的入口写法把单文件组件 `src/App.vue` 挂载到 `index.html` 的 `#app` 上。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-entry-sfc-build
```

## 任务

1. 打开 `src/main.js`，引入 `Vue`、`./App.vue` 与 `./style.css`。
2. 设置 `Vue.config.productionTip = false`。
3. 用 `new Vue({ render: (h) => h(App) }).$mount('#app')` 创建并挂载根实例。
4. 不要改 `src/App.vue` 和 `index.html`，也不要使用 `createApp`。

## 自检

- 页面显示标题“Vue 2 项目入口与 SFC 构建”，`count` 初始为 `0`，点击“加 1”后数字增长。
- 浏览器控制台没有 `runtime-only build` 或模板编译相关的报错。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] `render: (h) => h(App)` 与 `template: '<App/>'` 有什么区别？为什么本练习要用 `render`？
- [U2] Vue 2 的 `new Vue` 入口写法与 Vue 3 的 `createApp` 有什么主要差异？

## 你可以先看

- `src/main.js` 的 `TODO` 注释。
- `src/App.vue` 与 `index.html` 的结构。
- 对应知识卡的“概念”“最小示例”和“边界与常见错误”部分。
