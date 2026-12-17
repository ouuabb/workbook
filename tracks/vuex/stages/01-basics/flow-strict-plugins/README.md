# Vuex 单向数据流、严格模式、开发环境与插件

对应线上知识卡：[VUEX-1.2 Vuex 单向数据流、严格模式、开发环境与插件](https://cordis.234.wiki/cards/82f1819a-da28-4095-90ee-b00369cbd04c)

## 本练习练什么

在开发环境开启严格模式，并写一个通过 store.subscribe 记录 mutation 的 Vuex 插件，理解组件只能经由 mutation 修改 state。

## 涉及文件

- src/main.js
- src/App.vue
- src/store/index.js（TODO）

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex flow-strict-plugins

## TODO 位置

- src/store/index.js：strict 目前写死为 false，改成 isDev；createLogPlugin 目前为空实现，补上 subscribe 与取消订阅逻辑；plugins 数组目前为空，补上 createLogPlugin()。

## 完成标准（可观察结果）

- 点击“提交 mutation +1”后 count 增加，控制台打印 [mutation] increment 1。
- 点击“绕过 mutation 直接改 state”时，开发模式下控制台出现 Vuex 严格模式报错（do not mutate vuex store state outside mutation handlers）。
- 点击“分发 action 异步 +1”后约 300ms count 增加，并且控制台有对应 mutation 日志。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么严格模式只在开发环境开启，而不是在生产环境也一直打开？
- [U2] 日志插件里的 `store.subscribe` 是什么时候被登记的，返回的函数有什么用？
- [U3] 为什么“直接改 state”在严格模式下会被 Vuex 报错，而 mutation 里的修改不会？
