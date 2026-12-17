# provide 的值如何保持响应式

对应线上知识卡：[VUE3-7.4.2 provide 的值如何保持响应式](https://cordis.234.wiki/cards/9487986a-8d5f-497c-b2a0-dcb8317c7128)

## 目标

对比 provide reactive 对象、普通对象字面量、解构读取和 readonly 包装，理解注入值如何保持响应式。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-provide-reactive
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `SettingsProvider.vue` 中分别 `provide('settings', readonly(settings))` 和 `provide('plainSettings', { fontSize: settings.fontSize })`。
2. 在 `SettingsPanel.vue` 中注入这两份设置，并补充一份解构读取的对照 `const { fontSize: destructured } = inject('settings', { fontSize: 0 })`。
3. 点击提供方的“放大字号 +2”，观察直接读取、普通对象、解构读取三者的差异。
4. 实现 `tryWrite()` 尝试修改 `settings.fontSize`，确认只读警告且值不变。

## 自检

- 点击“放大字号 +2”后，直接读取的 settings.fontSize 更新。
- 普通对象与解构后的读数保持不变。
- 点击写入按钮后控制台出现只读警告，字号不变。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `plainSettings` 和 `destructured` 在 `fontSize` 改变后不会更新？
- [U2] 为什么 `readonly(settings)` 能让后代读取到更新，却写不进去？

## 你可以先看

- `src/components/SettingsProvider.vue` 与 `SettingsPanel.vue` 的 `TODO`。
- 知识卡“边界与常见错误”中关于普通对象、解构与 readonly 的条目。
