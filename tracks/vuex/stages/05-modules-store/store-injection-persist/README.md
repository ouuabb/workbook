# store 与 Vue 实例配合、this.$store、store 注入、组件外使用与持久化

对应线上知识卡：[VUEX-5.2 store 与 Vue 实例配合、this.$store、store 注入、组件外使用与持久化](https://cordis.234.wiki/cards/1d6079bf-7385-403d-8109-3779c2914963)

## 本练习练什么

补全一个监听 mutation 并把 theme 写入 localStorage 的 Vuex 插件，同时观察根实例注入后的 this.$store 以及组件外直接 import store 的用法。

## 涉及文件

- src/main.js
- src/App.vue
- src/store/index.js
- src/store/outside.js
- src/store/plugins/persist.js（TODO）

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex store-injection-persist

## TODO 位置

- src/store/plugins/persist.js：createPersistPlugin 目前是空实现，补上 store.subscribe 写入 localStorage（判断 mutation.type 为 SET_THEME）并返回取消函数。

## 完成标准（可观察结果）

- 初始主题为 light（或上次保存的 dark），组件内与组件外读取到的主题一致。
- 点击“切换主题并写入 localStorage”后两个主题显示同步切换，localStorage 中 vuex-lab:theme 的值随之更新。
- 刷新页面后主题保持为切换后的值，不再回到默认 light。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 持久化插件为什么要在 `store.subscribe` 的回调里判断 `mutation.type === 'SET_THEME'`，而不是每次 mutation 都写 `localStorage`？
- [U2] 刷新页面后主题为什么能恢复，而不是被重置成 `light`？
- [U3] 为什么插件函数接收 `store` 作为参数，并且 `src/store/index.js` 里写成 `plugins: [createPersistPlugin(STORAGE_KEY)]`？
