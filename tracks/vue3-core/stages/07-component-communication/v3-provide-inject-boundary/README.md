# provide/inject 的边界

对应线上知识卡：[VUE3-7.4.1 provide/inject 的边界](https://cordis.234.wiki/cards/d270b53e-9a96-4ede-9557-102c72082ba1)

## 目标

用 Symbol 作为注入 key，在祖先组件 provide 主题，验证多层后代能 inject 到，而 Provider 子树外的兄弟组件只能拿到 fallback。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue3-core
npm run ex -- vue3-core v3-provide-inject-boundary
```

只想换端口时加 `--port 5174`。

## 任务

1. 在 `ThemeProvider.vue` 中用 `provide(THEME_KEY, { mode: 'dark', accent: '#7c3aed' })` 提供主题。
2. 在 `GrandPanel.vue` 中用 `inject(THEME_KEY, fallback)` 读取主题，fallback 自行定义一个“未提供”的对象。
3. 在 `OrphanPanel.vue` 中也用 `inject(THEME_KEY, fallback)` 读取；它不在 ThemeProvider 子树内。
4. 观察三层后代 ChildPanel/GrandPanel 与外部 OrphanPanel 显示的主题差异。

## 自检

- ChildPanel 里的 GrandPanel 显示 dark 主题与紫色 accent。
- OrphanPanel 显示 fallback 里的“未提供”主题。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么中间层 `ChildPanel` 不读取主题，`GrandPanel` 仍能拿到 `ThemeProvider` 提供的值？
- [U2] 为什么 `OrphanPanel` 拿不到 Provider 的主题，只能得到 fallback？

## 你可以先看

- `src/components/ThemeProvider.vue`、`GrandPanel.vue`、`OrphanPanel.vue` 的 `TODO`。
- `src/App.vue` 中 ThemeProvider 包裹了哪些组件、OrphanPanel 放在哪里。
