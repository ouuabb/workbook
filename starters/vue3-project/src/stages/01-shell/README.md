# 阶段 01-shell · 应用外壳与入口

> 参考版：先理解项目怎样启动、导航从哪里来、全局设置怎样提供。

## 先读

- `src/main.js`
- `src/App.vue`
- `src/styles.css`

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

