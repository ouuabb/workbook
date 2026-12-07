# 阶段 01-shell · 应用外壳与入口

> 参考版：先理解项目怎样启动、导航从哪里来、全局设置怎样提供。

## 逐文件导读

| 文件 | 对应知识点 | 先读什么 | 验收什么 |
| --- | --- | --- | --- |
| `src/main.js` | `createApp`、`app.use`、`mount`、安装顺序 | 三个 import 和最后三行调用 | 知道 Pinia 为什么必须比 Router 先安装；能说出 `#app` 在 `index.html` 里 |
| `src/stages/01-shell/App.vue` | `provide` / `inject`、`RouterLink` / `RouterView`、具名导航 | 模板里的 5 个链接，再回头看 `<script setup>` 里的 `provide('appSettings', settings)` | 改导航文字能看到变化；把 provide 的键名改掉，响应区的“紧凑模式”应失效但不报错（inject 有兜底） |
| `src/styles.css` | 全局样式与类名约定（不是 Vue API） | 只读，不用改；先扫一眼 `.site-header`、`.page-head`、`.btn` 三类 | 能对上页面里出现的 class 名，知道样式为什么生效 |

> 注意：`src/App.vue` 不存在，外壳组件在 `src/stages/01-shell/App.vue`；项目根目录的 `index.html` 里才有 `#app`。

## 本阶段读法

1. 先读 `src/main.js`：只有 20 多行，但决定了“谁先谁后”。
2. 再读 `App.vue` 的模板：导航是 `RouterLink`，页面出口是 `RouterView`，两者都由 09-router 的路由表驱动。
3. 最后看 `provide`：它是本项目“全局设置”的第一站，下一站是 02 阶段的 `ResponsePanel.vue`。
4. 顺序不要反：先搞清启动，再看页面，否则后面每个页面的 `useRoute()` 都会显得没有来源。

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

- [ ] 跑通项目并找到入口文件
- [ ] 改导航标题，观察页面变化
- [ ] 把 provide 的键名改一次，再改回

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。

## 知识卡片（会在后续文件重复出现）

> 重复不是复制粘贴错误，是复习。第一次没记住，就在下一个文件里再读一遍。

**setup 和 script setup**

- `setup` 是组合式 API 的入口。它在 `beforeCreate` 之前执行，内部没有 `this`。
- 旧选项可以读 `setup` 的返回值，但 `setup` 不能读旧选项。
- `<script setup>` 是编译时语法糖，顶层绑定会直接暴露给模板。
- 普通顶层变量不是响应式数据；要让模板跟着变，仍然要用 `ref` 或 `reactive`。

