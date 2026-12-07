# 阶段 01-shell · 应用外壳与入口

> 练习版：先理解项目怎样启动、导航从哪里来、全局设置怎样提供。

## 先读

- `src/main.js`
- `src/stages/01-shell/App.vue`
- `src/styles.css`

## 本阶段文件导览

| 文件 | 角色 | 本阶段要做什么 |
| --- | --- | --- |
| `src/main.js` | 创建应用，`use(pinia)` → `use(router)` → `mount` | 读懂启动顺序，不改 |
| `src/stages/01-shell/App.vue` | 页头导航、`<RouterView />`、`provide('appSettings')`、`<ToastHost />` | 读 + 改导航文案练习 |
| `src/styles.css` | 全站类名与布局 | 只读，不改类名 |
| `src/stages/09-router/index.js` | 路由表 | 只读；阶段 09 才补守卫 |

## 关键知识点

- createApp
- Pinia 与 Router 的安装顺序
- provide / inject
- RouterLink / RouterView

## 对应 zx 笔记

- [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
- [Vue 3 的 script setup 是什么](https://cordis.234.wiki/notes/35b0bb0f-5351-4830-bf05-35612b542606)
- [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)

## 本阶段必须完成

- [ ] 跑通项目，指出 `main.js` 里四步启动顺序，并解释为什么 Pinia 先于 Router
- [ ] 找到 `App.vue` 里 5 个导航链接和 `<RouterView />` 的位置
- [ ] 把导航里的“集合”改成“我的集合”，观察热更新；再改回原文案
- [ ] 把 `provide` 的键名改一次，刷新观察 `ResponsePanel` 的 inject 是否失效；再改回
- [ ] 打开一个不存在的地址，确认落到 404

## 完成标准

- [ ] 能画出 `main.js → App.vue → RouterView → 阶段页面` 的渲染链。
- [ ] 5 个导航都能到达；`/settings` 自动变成 `/settings/general`。
- [ ] 不存在的地址显示 404，不是白屏。
- [ ] `provide` / `inject` 的键名一致；改键名后能解释失效原因。
- [ ] 除导航文案外，没有改动功能、样式类名或路由。

## 如何自测

1. 运行 `npm run dev`，打开 `http://127.0.0.1:5176/`。
2. 依次点 5 个导航，地址栏与页面标题都应变化。
3. 手动访问 `/settings`（应跳到 `/settings/general`）和 `/no-such-page`（应显示 404）。
4. 打开控制台，确认没有 “injection not found” 之类的警告。

完整任务边界见 `docs/stages.md`；不要把参考版直接复制进本项目。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**setup 和 script setup**

- `setup` 是组合式 API 的入口。它在 `beforeCreate` 之前执行，内部没有 `this`。
- 旧选项可以读 `setup` 的返回值，但 `setup` 不能读旧选项。
- `<script setup>` 是编译时语法糖，顶层绑定会直接暴露给模板。
- 普通顶层变量不是响应式数据；要让模板跟着变，仍然要用 `ref` 或 `reactive`。

