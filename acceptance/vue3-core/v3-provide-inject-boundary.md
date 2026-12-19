# 验收单：v3-provide-inject-boundary

- 练习：`vue3-core/stages/07-component-communication/64-v3-provide-inject-boundary`
- 知识卡：VUE3-7.4.1 provide/inject 的边界
- 验收版本：1

## 必过项

- [B1] Provider 子树内的 `GrandPanel` 显示主题模式 `dark`、强调色 `#7c3aed`，中间层 `ChildPanel` 不读取也能让后代拿到该主题。
- [B2] Provider 子树外的 `OrphanPanel` 显示 fallback 主题（自定义的“未提供”主题，不是 `dark` 与 `#7c3aed`）。
- [C1] 在 `src/components/ThemeProvider.vue` 中用导入的 `THEME_KEY` 调用 `provide(THEME_KEY, { mode: 'dark', accent: '#7c3aed' })`；在 `GrandPanel.vue` 与 `OrphanPanel.vue` 中用 `inject(THEME_KEY, fallback)` 读取，fallback 为自定义“未提供”对象；不改 `src/App.vue` 的组件树结构，不用全局变量传主题。

## 理解题

- [U1] 为什么中间层 `ChildPanel` 不读取主题，`GrandPanel` 仍能拿到 `ThemeProvider` 提供的值？
  - 关键点：provide/inject 沿组件祖先—后代链解析，不限于直接父子；可穿透任意层后代。
- [U2] 为什么 `OrphanPanel` 拿不到 Provider 的主题，只能得到 fallback？
  - 关键点：provide 只对其组件树中的后代生效；`OrphanPanel` 不在 Provider 子树内，注入时找不到提供者，于是使用 fallback。

## 不检查

- 页面布局、配色、字体和卡片样式。
- 练习没有要求的主题切换、响应式主题或全局状态库。
