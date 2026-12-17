# mutations 与 actions

对应线上知识卡：[VUEX-4.1 mutations 与 actions](https://cordis.234.wiki/cards/cacca1bb-3ebb-486b-94ba-e6b20f24b7a6)

## 本练习练什么

在 mutation 里同步修改 state，在 action 里封装异步流程并在延迟后 commit，组件分别用 mapMutations 与 mapActions 调用。

## 涉及文件

- src/main.js
- src/App.vue
- src/store/index.js（TODO）

## 怎么运行

在仓库根目录执行：

    npm install --prefix tracks/vuex
    npm run ex -- vuex mutations-actions

## TODO 位置

- src/store/index.js：increment 与 incrementAsync 目前只有空函数体，需要补全同步累加与返回 Promise 的延迟提交。

## 完成标准（可观察结果）

- 初始 count 为 0，异步状态为“空闲”。
- 点击“同步 +1”后 count 立即加 1。
- 点击“异步 +2”后状态先变为“等待中…”，约 300ms 后 count 加 2 且状态变为“已完成”。

## 理解题

做完后用文字回答下面的问题，不需要写进代码；验收时会检查你的回答。

- [U1] 为什么 `increment` mutation 必须同步完成，而 `incrementAsync` 可以返回 Promise 并包含 `setTimeout`？
- [U2] 为什么 `incrementAsync` 需要返回 Promise，组件里的 `runAsync` 才能正确把状态从“等待中…”改成“已完成”？
- [U3] 如果 `increment` 写成 `state.count = payload` 而不是累加，点击“同步 +1”和“异步 +2”会出现什么问题？
