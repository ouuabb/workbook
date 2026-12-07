# 阶段 08-settings · 设置与状态持久化

> 参考版：完成设置页、Pinia 持久化插件，并对照 Options API 的 $refs / $parent。

## 先读

- `pinia.js`
- `settings.js`
- `SettingsView.vue`
- `SettingsGeneralView.vue`
- `OptionsApiLab.vue`

## 关键知识点

- Options Store
- $patch
- $subscribe
- 插件
- provide / inject
- $refs / $parent

## 对应 zx 笔记

- [Vue 3 的 setup 是什么](https://cordis.234.wiki/notes/dc9c6d0a-f1d0-4f5f-a661-d15f8636e9ae)
- [Vue 3 的 $refs、$parent 与 provide/inject](https://cordis.234.wiki/notes/ba9a2df2-7a05-4585-9688-a9ca7d2f97e0)
- [Vue 3 的 v-model 与 $attrs](https://cordis.234.wiki/notes/cc0df465-6f37-4bad-be4d-27530994060b)
- [Pinia 官方文档：Plugins](https://pinia.vuejs.org/core-concepts/plugins.html)

## 本阶段必须完成

- [ ] 补插件恢复与订阅
- [ ] 补设置页保存/重置
- [ ] 补数据清理与旧写法对照

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。
