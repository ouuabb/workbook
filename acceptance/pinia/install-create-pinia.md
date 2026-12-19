# 验收单：install-create-pinia

- 练习：`pinia/stages/01-basics/02-install-create-pinia`
- 知识卡：PINIA-1.2 安装创建与初始化
- 验收版本：1

## 必过项

- [B1] 页面不再显示“尚未安装 Pinia”，而是显示“当前主题：light（深色：否）”。
- [B2] 点击“切换主题”后显示变为“当前主题：dark（深色：是）”，再次点击切回 light。
- [C1] 只在 `src/main.js` 的 TODO 处补全：用 `createPinia()` 创建实例，并在 `app.mount('#app')` 之前调用 `app.use(pinia)`；不修改 `src/App.vue` 与 `src/stores/settings.js`。

## 理解题

- [U1] 为什么必须在挂载前执行 `app.use(pinia)`，页面才不会停在“尚未安装 Pinia”？
  - 关键点：组件渲染时会执行 setup 并读取当前 Pinia 实例；`app.use(pinia)` 才会把 Pinia 安装到应用并设置活动实例；在挂载前安装，组件初始化时才能取到 store。
- [U2] `toggleTheme` 修改 `theme` 后，`isDark` 为什么不需要在 action 里手动更新？
  - 关键点：`isDark` 是依赖 state 的 getter；state.theme 变化后 getter 重新计算；模板读取 getter 自动更新。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 本练习没有要求的持久化、插件、额外 store 或路由。
