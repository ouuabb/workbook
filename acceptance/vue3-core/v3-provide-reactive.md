# 验收单：v3-provide-reactive

- 练习：`vue3-core/stages/07-component-communication/65-v3-provide-reactive`
- 知识卡：VUE3-7.4.2 provide 的值如何保持响应式
- 验收版本：1

## 必过项

- [B1] 点击“放大字号 +2”后，提供方与 `SettingsPanel` 直接读取的 `settings.fontSize` 同步增加 2。
- [B2] 同一操作下，普通对象 `plainSettings.fontSize` 与解构后的 `destructured` 读数保持原值不变。
- [B3] 点击“尝试写入 settings.fontSize”后，控制台出现只读/readonly 警告，页面字号不变。
- [C1] 在 `src/components/SettingsProvider.vue` 中用 `provide('settings', readonly(settings))` 与 `provide('plainSettings', { fontSize: settings.fontSize })` 提供两份值；在 `SettingsPanel.vue` 中分别注入 `settings`（fallback）、`plainSettings`（fallback）与解构读取的对照，`tryWrite()` 中故意写 `settings.fontSize`；不改 `src/App.vue` 与 `reactive` 源数据。

## 理解题

- [U1] 为什么 `plainSettings` 和 `destructured` 在 `fontSize` 改变后不会更新？
  - 关键点：`plainSettings` 是创建时复制了值的普通快照对象，不是响应式的；解构在注入时只取出当前值，断开与响应式对象的连接。
- [U2] 为什么 `readonly(settings)` 能让后代读取到更新，却写不进去？
  - 关键点：`readonly` 包装返回只读响应式代理，读取仍追踪源响应式数据所以更新可见；写入在开发期警告并被阻止，不改变源。

## 不检查

- 页面布局、配色、字体和按钮样式。
- 练习没有要求的多字段设置、持久化或额外注入 key。
