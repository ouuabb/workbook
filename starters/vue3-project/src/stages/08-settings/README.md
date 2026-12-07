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

## 本阶段必须完成

- [ ] 补插件恢复与订阅
- [ ] 补设置页保存/重置
- [ ] 补数据清理与旧写法对照

## 验收

按上面的任务逐项运行，确认页面可操作、控制台无报错，再进入下一阶段。

本阶段代码都在本目录；入口文件 `src/main.js` 和样式 `src/styles.css` 保持根目录。
