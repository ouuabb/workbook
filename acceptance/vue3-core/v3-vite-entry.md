# 验收单：v3-vite-entry

- 练习：`vue3-core/stages/10-template-and-sfc/80-v3-vite-entry`
- 知识卡：VUE3-10.2.3 Vite 项目入口
- 验收版本：1

## 必过项

- [B1] 页面显示包含“Vite 项目入口”标题与“挂载点：#app”的 `App.vue` 内容卡片，并且 `src/style.css` 的样式正常加载。
- [B2] 浏览器控制台没有挂载失败（如 `Failed to mount app`）或模块加载失败报错。
- [C1] 只在 `src/main.js` 中完成入口链：从 `vue` 引入 `createApp`，引入 `./App.vue` 与 `./style.css`，调用 `createApp(App).mount('#app')`；不修改 `index.html` 中的 `<div id="app"></div>` 与 module 脚本，也不改 `src/App.vue`、`src/style.css`。

## 理解题

- [U1] `index.html` 与 `src/main.js` 在入口链里各自负责什么？
  - 关键点：`index.html` 提供页面骨架、`#app` 挂载容器和 `<script type="module" src="/src/main.js">` 加载入口；`src/main.js` 创建 Vue 应用并把根组件挂载到 `#app`。
- [U2] 为什么 `mount('#app')` 的选择器必须与 HTML 里的 `id` 一致？
  - 关键点：`mount` 用选择器查找页面中的挂载容器；找不到匹配元素时挂载失败并报错，应用无法呈现。

## 不检查

- 页面布局、配色、字体和卡片样式细节。
- 练习没有要求的 Vite 配置调整、生产打包或额外入口文件。
