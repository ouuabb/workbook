# Vuex 是什么

对应线上知识卡：[VUEX-1.1 Vuex 是什么](https://cordis.234.wiki/cards/643d1983-0292-4d13-a647-545ae7af6e6b)

## 本练习练什么

认识 Vuex 的四个核心选项 state、getters、mutations、actions，并在 Vue 2 中用 Vue.use(Vuex) 与 new Vuex.Store 创建并注入 store。

## 涉及文件

- src/main.js
- src/App.vue
- src/store/index.js（TODO）

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex vuex-store-basics

## TODO 位置

- src/store/index.js：getters 目前是空对象，补上 double；mutations 为空，补上 increment；actions 为空，补上 incrementAsync。

## 完成标准（可观察结果）

- 页面初始显示 count 为 0、double 为 0。
- 点击“同步 +1”后 count 加 1，double 变成 count 的 2 倍。
- 点击“异步 +1”后约 300ms count 加 1，double 同步变化。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么练习要求 `count` 只能通过 `increment` mutation 修改，而不是在 action 或组件里直接改 `state.count`？
- [U2] `actions.incrementAsync` 和 `mutations.increment` 的分工是什么，为什么把延时放在 action 里？
- [U3] 页面上的 `double` 为什么应该写成 getter 而不是在 state 里再维护一份字段？
