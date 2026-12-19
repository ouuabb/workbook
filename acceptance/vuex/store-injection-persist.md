# 验收单：store-injection-persist

- 练习：`vuex/stages/05-modules-store/10-store-injection-persist`
- 知识卡：VUEX-5.2 store 与 Vue 实例配合、this.$store、store 注入、组件外使用与持久化
- 验收版本：1

## 必过项

- [B1] 页面初始显示主题为 `light`（或浏览器中上次保存的 `dark`），`this.$store.state.theme` 与组件外读取到的主题一致。
- [B2] 点击“切换主题并写入 localStorage”后两处主题显示同步切换，`localStorage` 中 `vuex-lab:theme` 的值更新为切换后的主题。
- [B3] 刷新页面后主题保持为切换后的值，不再回到默认 `light`。
- [C1] 只在 `src/store/plugins/persist.js` 的 `createPersistPlugin` TODO 位置补全：返回接收 `store` 的插件函数，通过 `store.subscribe` 监听 mutation，仅在 `mutation.type === 'SET_THEME'` 时用传入的 `key` 调用 `localStorage.setItem(key, state.theme)`，写入放在 `try/catch` 中处理异常，并保存、返回 `subscribe` 的取消函数。不修改 `src/store/index.js`、`src/store/outside.js`、`src/App.vue`、`src/main.js`，不引入额外依赖。

## 理解题

- [U1] 持久化插件为什么要在 `store.subscribe` 的回调里判断 `mutation.type === 'SET_THEME'`，而不是每次 mutation 都写 `localStorage`？
  - 关键点：`subscribe` 每次 mutation 后都会调用；`theme` 只在 `SET_THEME` 后变化；过滤可以避免无关 mutation 触发不必要的写入；`state.theme` 在 mutation 执行后已是新值，可写入当前主题。
- [U2] 刷新页面后主题为什么能恢复，而不是被重置成 `light`？
  - 关键点：切换时插件把新主题写入 `localStorage`；刷新后 store 创建时读取 `vuex-lab:theme`，初始化 state 为保存的值；store 单例再次注入根实例后组件与组件外读取到同一个初始主题。
- [U3] 为什么插件函数接收 `store` 作为参数，并且 `src/store/index.js` 里写成 `plugins: [createPersistPlugin(STORAGE_KEY)]`？
  - 关键点：Vuex 创建 store 时会调用每个插件函数并传入 store；插件借此注册 `subscribe` 监听；`createPersistPlugin(STORAGE_KEY)` 先返回插件函数，再在 store 创建时执行并绑定存储键。

## 不检查

- 页面布局、配色、字体、按钮样式和主题视觉样式。
- 练习没有要求的跨标签页同步、过期时间、序列化封装、SSR 兼容或额外依赖。
