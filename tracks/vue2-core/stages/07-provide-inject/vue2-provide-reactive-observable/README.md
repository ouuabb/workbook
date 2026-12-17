# VUE2-7.2 让 provide 的值保持响应式

对应线上知识卡：[VUE2-7.2 让 provide 的值保持响应式](https://cordis.234.wiki/cards/a944a9b0-1851-4a45-b7bc-369e27421223)

## 目标

默认的 provide 是一个普通对象，不会自动响应式；用 `Vue.observable` 共享响应式状态，孙组件注入后能随状态更新。

## 运行

在仓库根目录执行：

```bash
npm install --prefix tracks/vue2-core
npm run ex -- vue2-core vue2-provide-reactive-observable
```

只想换端口时加 `--port 5174`。首次运行前先安装一次依赖。

## 任务

1. 在 `GrandchildCard.vue` 中声明 `inject: ['themeStore', 'setTheme']`，并添加 `computed.themeText` 返回当前主题。
2. 模板中显示 `themeText`，并添加一个按钮 `@click="setTheme(themeStore.theme === 'light' ? 'dark' : 'light')"` 切换主题。
3. 运行后点击孙组件里的切换按钮，确认 App 和中间层显示的主题同时变化。
4. 把 `App.vue` 里的 `Vue.observable` 临时换成普通对象，观察主题是否还联动，然后恢复。

## 自检

- 点击孙组件按钮后，App 的“当前主题”和孙组件文字同时切换。
- `themeStore` 由 `Vue.observable` 创建，修改它的 `theme` 属性会触发依赖更新。
- 没有直接给 inject 的值重新赋值。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么普通对象作为 `provide` 的值时主题联动不生效，而 `Vue.observable({ theme: 'light' })` 创建的对象可以？
- [U2] 为什么切换主题要写 `themeStore.theme = ...`，而不能写 `themeStore = ...` 重新赋值？

## 你可以先看

- `src/App.vue`
- `src/ChildSection.vue`
- `src/GrandchildCard.vue`
